# Okean Perps deployments

Contract addresses and ABIs for every network Okean Perps runs on, for integrators. Each network
is a separate deployment with its own contracts and accounts; nothing moves between them.

Every file here is generated from [okean-perps](https://github.com/okeanperps/okean-perps), the source of truth for
the contracts and their deployments. `source.json` names the commit it was generated from.
Do not edit the files by hand.

## Networks

### Robinhood Chain

| | |
| --- | --- |
| Chain ID | 4663 |
| RPC | https://rpc.mainnet.chain.robinhood.com |
| Explorer | https://robinhoodchain.blockscout.com |
| Gas token | ETH |
| Margin token | USDG [`0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168`](https://robinhoodchain.blockscout.com/address/0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168) |
| MarketFactory | [`0x1a8149d35BffF444563951364D1DF6BE738BB1F0`](https://robinhoodchain.blockscout.com/address/0x1a8149d35BffF444563951364D1DF6BE738BB1F0) |
| MarketDeployer | [`0x306B000AF51AbF3F229b9669C9B691340b63ef2A`](https://robinhoodchain.blockscout.com/address/0x306B000AF51AbF3F229b9669C9B691340b63ef2A) |
| Uniswap v3 factory | [`0x1f7d7550B1b028f7571E69A784071F0205FD2EfA`](https://robinhoodchain.blockscout.com/address/0x1f7d7550B1b028f7571E69A784071F0205FD2EfA) |
| Deploy block | 26564639 |

Files: [`4663/addresses.json`](4663/addresses.json), [`4663/abis/`](4663/abis).

### Elysium

| | |
| --- | --- |
| Chain ID | 99901 |
| RPC | https://rpc.elysium.kinetiq.xyz |
| Explorer | https://elysium.kinetiq.xyz/explorer |
| Gas token | HYPE |
| Margin token | USDC [`0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65`](https://elysium.kinetiq.xyz/address/0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65) |
| MarketFactory | [`0x16FC5043D8f76D561ff221398f94639a7df81Fbf`](https://elysium.kinetiq.xyz/address/0x16FC5043D8f76D561ff221398f94639a7df81Fbf) |
| MarketDeployer | [`0x5E9aEf138E6b94502550458Dc3522C23e0cA862F`](https://elysium.kinetiq.xyz/address/0x5E9aEf138E6b94502550458Dc3522C23e0cA862F) |
| Uniswap v3 factory | [`0x1707327F626496A7b5b3872e7E4d2879Df7d7a9f`](https://elysium.kinetiq.xyz/address/0x1707327F626496A7b5b3872e7E4d2879Df7d7a9f) |
| Deploy block | 17174207 |

Files: [`99901/addresses.json`](99901/addresses.json), [`99901/abis/`](99901/abis).

## Layout

```
<chain ID>/
  addresses.json   network, margin token, deployed contracts and deploy block
  abis/
    MarketFactory.json
    PerpMarket.json
    PoolTwapAdapter.json
source.json        the okean-perps commit these files come from
```

- `MarketFactory` launches markets and lists them: `marketCount()` and `marketAt(index)`.
  Indexers start reading its events at `deployBlock`.
- Each market is a `PerpMarket`. Its price comes from a `PoolTwapAdapter`, whose address the
  market returns from `adapter()`. Markets and adapters are created by the factory, so their
  addresses are read from the chain, not listed here.
- The margin token is the dollar stablecoin the factory returns from `usdc()`, with 6 decimals.
- `MarketDeployer` is only called by the factory.

## Use

```
npm install @okeanperps/deployments
```

```js
import addresses from "@okeanperps/deployments/4663/addresses.json" with { type: "json" };
import marketAbi from "@okeanperps/deployments/4663/abis/PerpMarket.json" with { type: "json" };
```

## Regenerate

From a clean, built checkout of okean-perps (`forge build` in its `contracts/` folder):

```
node scripts/generate.mjs <okean-perps checkout>
```

CI checks out the commit in `source.json`, builds it and runs
`node scripts/generate.mjs --check`, which fails if any file differs from what the script
produces.

## License

[MIT](LICENSE)
