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
| Deploy block | 130727653 |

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

### Elysium Testnet

| | |
| --- | --- |
| Chain ID | 99801 |
| RPC | https://testnet-rpc.elysium.kinetiq.xyz |
| Explorer | https://elysium.kinetiq.xyz/testnet-explorer |
| Gas token | HYPE |
| Margin token | tUSDC [`0x30a07e65cebCF7aFCc9aFEB0Bdb20d89682aD7D7`](https://elysium.kinetiq.xyz/testnet-explorer/address/0x30a07e65cebCF7aFCc9aFEB0Bdb20d89682aD7D7), with a faucet |
| MarketFactory | [`0xB9CEd4096Ff7a6703A49CF5e6Df1CF7dCb40D443`](https://elysium.kinetiq.xyz/testnet-explorer/address/0xB9CEd4096Ff7a6703A49CF5e6Df1CF7dCb40D443) |
| MarketDeployer | [`0xCb223d87109A9C91Ec148604071C1A6E67770690`](https://elysium.kinetiq.xyz/testnet-explorer/address/0xCb223d87109A9C91Ec148604071C1A6E67770690) |
| TestTokenLauncher | [`0x265533EcEC98c65a9eCE920F3Eb8297B0a2d321C`](https://elysium.kinetiq.xyz/testnet-explorer/address/0x265533EcEC98c65a9eCE920F3Eb8297B0a2d321C) |
| QuantumAccountFactory | [`0x225d3f8670D52F201388929b318A924f5096C8D3`](https://elysium.kinetiq.xyz/testnet-explorer/address/0x225d3f8670D52F201388929b318A924f5096C8D3) |
| RuneLauncher | [`0xFd008579515548B1860D6aB1C6806D9E4b7c86E3`](https://elysium.kinetiq.xyz/testnet-explorer/address/0xFd008579515548B1860D6aB1C6806D9E4b7c86E3) |
| Uniswap v3 factory | [`0x99b44c12bDB596043c92d656022c36536D9bF085`](https://elysium.kinetiq.xyz/testnet-explorer/address/0x99b44c12bDB596043c92d656022c36536D9bF085) |
| Deploy block | 34769282 |

Files: [`99801/addresses.json`](99801/addresses.json), [`99801/abis/`](99801/abis).

### Robinhood Chain Testnet

| | |
| --- | --- |
| Chain ID | 46630 |
| RPC | https://rpc.testnet.chain.robinhood.com |
| Explorer | https://explorer.testnet.chain.robinhood.com |
| Gas token | ETH |
| Margin token | tUSDG [`0x30a07e65cebCF7aFCc9aFEB0Bdb20d89682aD7D7`](https://explorer.testnet.chain.robinhood.com/address/0x30a07e65cebCF7aFCc9aFEB0Bdb20d89682aD7D7), with a faucet |
| MarketFactory | [`0xB9CEd4096Ff7a6703A49CF5e6Df1CF7dCb40D443`](https://explorer.testnet.chain.robinhood.com/address/0xB9CEd4096Ff7a6703A49CF5e6Df1CF7dCb40D443) |
| MarketDeployer | [`0xCb223d87109A9C91Ec148604071C1A6E67770690`](https://explorer.testnet.chain.robinhood.com/address/0xCb223d87109A9C91Ec148604071C1A6E67770690) |
| TestTokenLauncher | [`0x265533EcEC98c65a9eCE920F3Eb8297B0a2d321C`](https://explorer.testnet.chain.robinhood.com/address/0x265533EcEC98c65a9eCE920F3Eb8297B0a2d321C) |
| QuantumAccountFactory | [`0x225d3f8670D52F201388929b318A924f5096C8D3`](https://explorer.testnet.chain.robinhood.com/address/0x225d3f8670D52F201388929b318A924f5096C8D3) |
| RuneLauncher | [`0xc2F290f60192AE71e7c5f8B44B695eBA813bab7a`](https://explorer.testnet.chain.robinhood.com/address/0xc2F290f60192AE71e7c5f8B44B695eBA813bab7a) |
| Uniswap v3 factory | [`0x99b44c12bDB596043c92d656022c36536D9bF085`](https://explorer.testnet.chain.robinhood.com/address/0x99b44c12bDB596043c92d656022c36536D9bF085) |
| Deploy block | 162229704 |

Files: [`46630/addresses.json`](46630/addresses.json), [`46630/abis/`](46630/abis).

## Layout

```
<chain ID>/
  addresses.json   network, margin token, deployed contracts and deploy block
  abis/
    MarketFactory.json
    PerpMarket.json
    PoolTwapAdapter.json
    TestUSDC.json or TestUSDG.json, and TestTokenLauncher.json   testnets only
    QuantumAccountFactory.json and QuantumAccount.json           testnets only
    RuneLauncher.json                                            testnets only
source.json        the okean-perps commit these files come from
```

Robinhood Chain (4663) and Elysium (99901) are the mainnets. Elysium Testnet (99801) and
Robinhood Chain Testnet (46630) are for trying Okean Perps with test tokens; their
`addresses.json` has `"testnet": true`.

- `MarketFactory` launches markets and lists them: `marketCount()` and `marketAt(index)`.
  Indexers start reading its events at `deployBlock`.
- Each market is a `PerpMarket`. Its price comes from a `PoolTwapAdapter`, whose address the
  market returns from `adapter()`. Markets and adapters are created by the factory, so their
  addresses are read from the chain, not listed here.
- The margin token is the dollar stablecoin the factory returns from `usdc()`, with 6 decimals.
- `MarketDeployer` is only called by the factory.
- On a testnet the margin token is a test dollar token with 6 decimals: anyone can call
  `claim()` once a day for 25,000 of it, and `nextClaimAt(account)` says when the next claim is
  allowed (0 = now). `TestTokenLauncher` creates a test token with a pool to launch a market on.
- On the testnets, `QuantumAccountFactory` creates quantum accounts: wallets that trade on
  Okean Perps, where moving funds anywhere but into Okean markets takes a hash-based signature.
  `createAccount(everydayKey, pubSeed, root, dailyCap)` makes one account per key tree, at the
  address `predictAddress(pubSeed, root)` gives, and emits `AccountCreated`. Each account is a
  `QuantumAccount`; `QuantumAccount.json` is its ABI, and the factory's `implementation()` is
  the contract every account runs.
- On the testnets, `RuneLauncher` runs runes-style launches that end in a perp market:
  anyone calls `etch(name, symbol, terms)` to create a rune with fixed mint terms, and anyone
  calls `mint(runeId, count)` at the mint price, in the margin token. A rune that mints out is
  sealed with `seal(runeId)`, which opens its Uniswap v3 pool, and once the market factory's
  watch period is over `openMarket(runeId)` opens its Guarded perp market; `status(runeId)`
  says which stage it is at. A rune whose mint window ends first can be refunded with
  `refund(runeId)`. Runes are numbered from 1 to `runeCount()`.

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
