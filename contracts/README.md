# LetMeFind Contracts

## HotelSearchRegistry

Stores AI hotel search research on Monad Testnet.

```bash
cd contracts
forge install foundry-rs/forge-std --no-commit
forge test
forge script script/Deploy.s.sol \
  --rpc-url https://testnet-rpc.monad.xyz \
  --broadcast \
  --private-key $DEPLOYER_PRIVATE_KEY
```

Copy the deployed address into the root `.env` as `HOTEL_REGISTRY_ADDRESS`
and `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS`. Update `deployments/monad-testnet.json`.

Credits: `buyCredits()` costs exactly **0.5 MON** and grants **10** credits;
`spendCredit()` burns **1** credit before each search.
