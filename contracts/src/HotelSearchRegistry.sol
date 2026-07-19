// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title HotelSearchRegistry
/// @notice Stores AI hotel search research and prepaid search credits on Monad.
contract HotelSearchRegistry {
    struct SearchRecord {
        address user;
        string destination;
        uint256 budget;
        string recommendedHotel;
        uint256 confidence;
        uint256 timestamp;
        bytes32 searchHash;
    }

    uint256 public constant PACK_PRICE = 0.5 ether; // 0.5 MON
    uint256 public constant PACK_CREDITS = 10;

    address public immutable owner;

    mapping(bytes32 => SearchRecord) private searchesByHash;
    mapping(address => bytes32[]) private userSearchHashes;
    mapping(address => uint256) private _credits;
    /// @dev Spend tx hashes that were refunded (failed search) or settled (success).
    mapping(bytes32 => bool) private _settledSpends;

    event SearchSaved(
        address indexed user,
        bytes32 indexed searchHash,
        string destination,
        string recommendedHotel,
        uint256 confidence
    );

    event CreditsPurchased(
        address indexed user,
        uint256 creditsAdded,
        uint256 paid
    );

    event CreditSpent(address indexed user, uint256 remaining);

    event CreditRefunded(
        address indexed user,
        bytes32 indexed spendTxHash,
        uint256 remaining
    );

    event CreditSettled(bytes32 indexed spendTxHash);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Buy a pack of search credits (exactly 0.5 MON → 10 credits).
    function buyCredits() external payable {
        require(msg.value == PACK_PRICE, "Pack is 0.5 MON");
        _credits[msg.sender] += PACK_CREDITS;
        emit CreditsPurchased(msg.sender, PACK_CREDITS, msg.value);
    }

    /// @notice Spend one credit (required before each search).
    function spendCredit() external {
        require(_credits[msg.sender] > 0, "No credits");
        _credits[msg.sender] -= 1;
        emit CreditSpent(msg.sender, _credits[msg.sender]);
    }

    function creditsOf(address user) external view returns (uint256) {
        return _credits[user];
    }

    function isSpendSettled(bytes32 spendTxHash) external view returns (bool) {
        return _settledSpends[spendTxHash];
    }

    /// @notice Restore one credit after a failed search. Once per spend tx hash.
    function refundCredit(address user, bytes32 spendTxHash) external onlyOwner {
        require(user != address(0), "Bad user");
        require(spendTxHash != bytes32(0), "Bad hash");
        require(!_settledSpends[spendTxHash], "Already settled");
        _settledSpends[spendTxHash] = true;
        _credits[user] += 1;
        emit CreditRefunded(user, spendTxHash, _credits[user]);
    }

    /// @notice Mark a successful search spend as settled (no refund). Once per hash.
    function settleSpend(bytes32 spendTxHash) external onlyOwner {
        require(spendTxHash != bytes32(0), "Bad hash");
        require(!_settledSpends[spendTxHash], "Already settled");
        _settledSpends[spendTxHash] = true;
        emit CreditSettled(spendTxHash);
    }

    /// @notice Persist a search research record for msg.sender.
    function saveSearch(
        string calldata destination,
        uint256 budget,
        string calldata recommendedHotel,
        uint256 confidence,
        bytes32 searchHash
    ) external {
        require(searchHash != bytes32(0), "Invalid hash");
        require(bytes(destination).length > 0, "Empty destination");
        require(bytes(recommendedHotel).length > 0, "Empty hotel");
        require(confidence <= 100, "Confidence > 100");
        require(searchesByHash[searchHash].timestamp == 0, "Hash exists");

        SearchRecord memory record = SearchRecord({
            user: msg.sender,
            destination: destination,
            budget: budget,
            recommendedHotel: recommendedHotel,
            confidence: confidence,
            timestamp: block.timestamp,
            searchHash: searchHash
        });

        searchesByHash[searchHash] = record;
        userSearchHashes[msg.sender].push(searchHash);

        emit SearchSaved(
            msg.sender,
            searchHash,
            destination,
            recommendedHotel,
            confidence
        );
    }

    function getSearch(bytes32 searchHash) external view returns (SearchRecord memory) {
        SearchRecord memory record = searchesByHash[searchHash];
        require(record.timestamp != 0, "Not found");
        return record;
    }

    function getUserSearches(address user) external view returns (SearchRecord[] memory) {
        bytes32[] storage hashes = userSearchHashes[user];
        SearchRecord[] memory records = new SearchRecord[](hashes.length);
        for (uint256 i = 0; i < hashes.length; i++) {
            records[i] = searchesByHash[hashes[i]];
        }
        return records;
    }
}
