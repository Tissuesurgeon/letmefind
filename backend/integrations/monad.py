"""Monad RPC helpers for HotelSearchRegistry (history + credits)."""

from __future__ import annotations

import json
import logging
from pathlib import Path

from web3 import Web3

from config import get_settings
from models import SearchRecord

logger = logging.getLogger(__name__)

_ABI_PATHS = [
    Path(__file__).resolve().parents[2] / "shared" / "abi" / "HotelSearchRegistry.json",
    Path(__file__).resolve().parents[1] / "abi" / "HotelSearchRegistry.json",
]

# CreditSpent(address indexed user, uint256 remaining)
_CREDIT_SPENT_TOPIC = "0x" + Web3.keccak(text="CreditSpent(address,uint256)").hex().removeprefix("0x")


def _load_abi() -> list:
    for path in _ABI_PATHS:
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8"))
    raise FileNotFoundError("HotelSearchRegistry ABI not found")


def _contract():
    settings = get_settings()
    if not settings.hotel_registry_address:
        return None, None
    w3 = Web3(Web3.HTTPProvider(settings.monad_rpc_url, request_kwargs={"timeout": 30}))
    contract = w3.eth.contract(
        address=Web3.to_checksum_address(settings.hotel_registry_address),
        abi=_load_abi(),
    )
    return w3, contract


def get_user_searches(address: str) -> list[SearchRecord]:
    settings = get_settings()
    if not settings.hotel_registry_address:
        logger.warning("HOTEL_REGISTRY_ADDRESS unset — returning empty history")
        return []

    try:
        _w3, contract = _contract()
        if contract is None:
            return []
        checksum = Web3.to_checksum_address(address)
        rows = contract.functions.getUserSearches(checksum).call()
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to read on-chain history: %s", exc)
        return []

    records: list[SearchRecord] = []
    for row in rows:
        user = row[0] if not hasattr(row, "user") else row.user
        destination = row[1] if not hasattr(row, "destination") else row.destination
        budget = row[2] if not hasattr(row, "budget") else row.budget
        hotel = (
            row[3]
            if not hasattr(row, "recommendedHotel")
            else row.recommendedHotel
        )
        confidence = row[4] if not hasattr(row, "confidence") else row.confidence
        timestamp = row[5] if not hasattr(row, "timestamp") else row.timestamp
        search_hash = row[6] if not hasattr(row, "searchHash") else row.searchHash
        if isinstance(search_hash, bytes):
            search_hash = "0x" + search_hash.hex()
        records.append(
            SearchRecord(
                user=str(user),
                destination=str(destination),
                budget=int(budget),
                recommendedHotel=str(hotel),
                confidence=int(confidence),
                timestamp=int(timestamp),
                searchHash=str(search_hash),
            )
        )
    records.sort(key=lambda r: r.timestamp, reverse=True)
    return records


def credits_of(address: str) -> int | None:
    """Return on-chain credit balance, or None if registry unavailable."""
    settings = get_settings()
    if not settings.hotel_registry_address:
        return None
    try:
        _w3, contract = _contract()
        if contract is None:
            return None
        checksum = Web3.to_checksum_address(address)
        return int(contract.functions.creditsOf(checksum).call())
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to read credits: %s", exc)
        return None


def _normalize_tx_hash(tx_hash: str) -> str:
    h = tx_hash.strip()
    if not h.startswith("0x"):
        h = "0x" + h
    return h


def _spend_key(tx_hash: str) -> bytes:
    h = _normalize_tx_hash(tx_hash)[2:]
    if len(h) != 64:
        raise ValueError(f"Invalid spend tx hash length: {tx_hash}")
    return bytes.fromhex(h)


def verify_credit_spent(address: str, tx_hash: str) -> bool:
    """True if tx receipt contains CreditSpent from address on the registry."""
    settings = get_settings()
    if not settings.hotel_registry_address:
        return False
    try:
        w3, _contract_obj = _contract()
        if w3 is None:
            return False
        tx_hash = _normalize_tx_hash(tx_hash)
        receipt = w3.eth.get_transaction_receipt(tx_hash)
        if receipt is None or receipt.get("status") != 1:
            return False
        registry = Web3.to_checksum_address(settings.hotel_registry_address).lower()
        user_topic = "0x" + Web3.to_checksum_address(address)[2:].lower().zfill(64)
        spent_topic = _CREDIT_SPENT_TOPIC
        if not spent_topic.startswith("0x"):
            spent_topic = "0x" + spent_topic
        for log in receipt.get("logs") or []:
            log_addr = (log.get("address") or "").lower()
            topics = [t.hex() if isinstance(t, (bytes, bytearray)) else str(t) for t in (log.get("topics") or [])]
            topics = [t if t.startswith("0x") else "0x" + t for t in topics]
            if log_addr != registry:
                continue
            if len(topics) < 2:
                continue
            if topics[0].lower() == spent_topic.lower() and topics[1].lower() == user_topic.lower():
                return True
        return False
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to verify spend tx %s: %s", tx_hash, exc)
        return False


def is_spend_settled(tx_hash: str) -> bool:
    """True if this spend was already refunded or settled after a successful search."""
    settings = get_settings()
    if not settings.hotel_registry_address:
        return False
    try:
        _w3, contract = _contract()
        if contract is None:
            return False
        return bool(contract.functions.isSpendSettled(_spend_key(tx_hash)).call())
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to read spend settled status: %s", exc)
        return False


def _owner_account():
    settings = get_settings()
    pk = (settings.deployer_private_key or "").strip()
    if not pk:
        return None, None, None
    w3, contract = _contract()
    if w3 is None or contract is None:
        return None, None, None
    if not pk.startswith("0x"):
        pk = "0x" + pk
    account = w3.eth.account.from_key(pk)
    return w3, contract, account


def _send_owner_tx(build_fn) -> str | None:
    """Sign and send an owner-only registry tx. Returns tx hash hex or None."""
    w3, _contract_obj, account = _owner_account()
    if w3 is None or account is None:
        logger.warning("DEPLOYER_PRIVATE_KEY unset — cannot send owner tx")
        return None
    try:
        nonce = w3.eth.get_transaction_count(account.address)
        gas_price = w3.eth.gas_price
        tx = build_fn(
            {
                "from": account.address,
                "nonce": nonce,
                "gas": 250_000,
                "gasPrice": gas_price,
                "chainId": w3.eth.chain_id,
            }
        )
        signed = account.sign_transaction(tx)
        raw = getattr(signed, "raw_transaction", None) or signed.rawTransaction
        sent = w3.eth.send_raw_transaction(raw)
        receipt = w3.eth.wait_for_transaction_receipt(sent, timeout=120)
        hex_hash = sent.hex() if hasattr(sent, "hex") else str(sent)
        if not hex_hash.startswith("0x"):
            hex_hash = "0x" + hex_hash
        if receipt.get("status") != 1:
            logger.error("Owner tx failed: %s", hex_hash)
            return None
        return hex_hash
    except Exception as exc:  # noqa: BLE001
        logger.exception("Owner tx failed: %s", exc)
        return None


def refund_credit(address: str, spend_tx_hash: str) -> bool:
    """Restore 1 credit after a failed search. Idempotent if already settled."""
    if is_spend_settled(spend_tx_hash):
        logger.info("Spend %s already settled — skip refund", spend_tx_hash)
        return True
    w3, contract, account = _owner_account()
    if contract is None or account is None:
        return False
    user = Web3.to_checksum_address(address)
    key = _spend_key(spend_tx_hash)

    def build(tx_fields: dict):
        return contract.functions.refundCredit(user, key).build_transaction(tx_fields)

    tx_hash = _send_owner_tx(build)
    if tx_hash:
        logger.info("Refunded credit for %s spend=%s tx=%s", address, spend_tx_hash, tx_hash)
        return True
    return False


def settle_spend(spend_tx_hash: str) -> bool:
    """Mark a successful search spend as settled (no refund)."""
    if is_spend_settled(spend_tx_hash):
        return True
    w3, contract, account = _owner_account()
    if contract is None or account is None:
        return False
    key = _spend_key(spend_tx_hash)

    def build(tx_fields: dict):
        return contract.functions.settleSpend(key).build_transaction(tx_fields)

    tx_hash = _send_owner_tx(build)
    if tx_hash:
        logger.info("Settled spend %s tx=%s", spend_tx_hash, tx_hash)
        return True
    return False
