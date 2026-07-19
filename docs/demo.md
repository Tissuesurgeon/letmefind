# Demo script

1. Open LetMeFind (`http://localhost:3000`).
2. Connect a Monad Testnet wallet (browser injected wallet, e.g. MetaMask). Fund via https://faucet.monad.xyz if needed.
3. Search:

   ```
   Find me a hotel in Dubai under $600 with breakfast, fast WiFi and a swimming pool.
   ```

4. On `/search`, show the agent pipeline:
   - **Planning…** structured preferences
   - **Searching…** multi-source web research (queries → pages → extract)
   - **Ranking…** Top Match + explanations citing why it fits
5. Click **Save research** on the Top Match. Approve the Monad transaction.
6. Open the MonadVision toast link to show the tx.
7. Open **History** — the saved AI search appears in the on-chain timeline.
