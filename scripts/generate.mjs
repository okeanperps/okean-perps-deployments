// Regenerates every file in this repository that comes from okean-perps: each chain's
// addresses.json and abis/, source.json and README.md.
//
//   node scripts/generate.mjs <okean-perps checkout>           writes the files
//   node scripts/generate.mjs --check <okean-perps checkout>   fails if any file differs
//
// The checkout must be clean and built: run `forge build` in its contracts/ folder first.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SOURCE_REPOSITORY = "https://github.com/okeanperps/okean-perps";

/** The contracts whose ABIs are published, as named in the okean-perps build output. */
const ABIS = ["MarketFactory", "PerpMarket", "PoolTwapAdapter"];

/** Every market's arithmetic uses 6 decimals; the market contract refuses any other margin token. */
const MARGIN_DECIMALS = 6;

const HYPE = { name: "HYPE", symbol: "HYPE", decimals: 18 };
const ETH = { name: "Ether", symbol: "ETH", decimals: 18 };

/**
 * The live networks: the mainnets in the order the app lists them, then the testnets. On a
 * mainnet the margin token's address is read from the deploy script's constants in okean-perps,
 * which cite each chain's official token list. On a testnet it is the test dollar token the
 * deployment recorded, whose faucet anyone can claim from; the testnet also records the test-token
 * launcher, and both contracts' ABIs are published with the network's. A network with
 * `quantumAccounts` also records its quantum account factory, published with the factory's and
 * the account's ABIs; one with `runes` records its rune launcher, published with its ABI.
 */
const NETWORKS = [
  {
    chainId: 4663,
    name: "Robinhood Chain",
    rpcUrl: "https://rpc.mainnet.chain.robinhood.com",
    explorerUrl: "https://robinhoodchain.blockscout.com",
    explorerAddressUrl: "https://robinhoodchain.blockscout.com/address/",
    nativeCurrency: ETH,
    marginToken: { symbol: "USDG", file: "contracts/script/RobinhoodMainnet.sol", constant: "USDG" },
  },
  {
    chainId: 99901,
    name: "Elysium",
    rpcUrl: "https://rpc.elysium.kinetiq.xyz",
    explorerUrl: "https://elysium.kinetiq.xyz/explorer",
    explorerAddressUrl: "https://elysium.kinetiq.xyz/address/",
    nativeCurrency: HYPE,
    marginToken: { symbol: "USDC", file: "contracts/script/ElysiumMainnet.sol", constant: "USDC" },
  },
  {
    chainId: 99801,
    name: "Elysium Testnet",
    testnet: true,
    rpcUrl: "https://testnet-rpc.elysium.kinetiq.xyz",
    explorerUrl: "https://elysium.kinetiq.xyz/testnet-explorer",
    explorerAddressUrl: "https://elysium.kinetiq.xyz/testnet-explorer/address/",
    nativeCurrency: HYPE,
    marginToken: { symbol: "tUSDC", contract: "TestUSDC" },
    quantumAccounts: true,
    runes: true,
  },
  {
    chainId: 46630,
    name: "Robinhood Chain Testnet",
    testnet: true,
    rpcUrl: "https://rpc.testnet.chain.robinhood.com",
    explorerUrl: "https://explorer.testnet.chain.robinhood.com",
    explorerAddressUrl: "https://explorer.testnet.chain.robinhood.com/address/",
    nativeCurrency: ETH,
    marginToken: { symbol: "tUSDG", contract: "TestUSDG" },
    quantumAccounts: true,
    runes: true,
  },
];

/** The test-token launcher every testnet deployment records, as named in its deployment file. */
const TEST_TOKEN_LAUNCHER = "TestTokenLauncher";

/** The quantum account factory, as named in the deployment file, and the ABIs published with it. */
const QUANTUM_FACTORY = "QuantumAccountFactory";
const QUANTUM_ABIS = [QUANTUM_FACTORY, "QuantumAccount"];

/** The rune launcher, as named in the deployment file and the build output. */
const RUNE_LAUNCHER = "RuneLauncher";

/**
 * The ABIs published for `network`: the shared ones, then a testnet's test contracts, then the
 * quantum account contracts and the rune launcher where the network has them.
 */
function abiNames(network) {
  return [
    ...ABIS,
    ...(network.testnet ? [network.marginToken.contract, TEST_TOKEN_LAUNCHER] : []),
    ...(network.quantumAccounts ? QUANTUM_ABIS : []),
    ...(network.runes ? [RUNE_LAUNCHER] : []),
  ];
}

const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function git(cwd, ...args) {
  return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();
}

function readJson(file) {
  if (!existsSync(file)) fail(`Missing ${file}`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function address(value, what) {
  if (typeof value !== "string" || !ADDRESS.test(value)) fail(`${what} is not an address: ${value}`);
  return value;
}

/** The address a Solidity library declares as `address internal constant <name> = 0x...;`. */
function solidityConstant(source, file, name) {
  const text = readFileSync(join(source, file), "utf8");
  const match = text.match(new RegExp(`address\\s+internal\\s+constant\\s+${name}\\s*=\\s*(0x[0-9a-fA-F]{40})\\s*;`));
  if (!match) fail(`${file} declares no address constant ${name}`);
  return match[1];
}

function addressesFor(source, network) {
  const file = join(source, "deployments", `${network.chainId}.json`);
  const d = readJson(file);
  if (d.chainId !== network.chainId) fail(`${file} is for chain ${d.chainId}`);
  if (!Number.isSafeInteger(d.deployBlock) || d.deployBlock < 0) fail(`${file} has no deploy block`);
  const token = network.marginToken;
  const contracts = {
    MarketFactory: address(d.contracts?.MarketFactory, "contracts.MarketFactory"),
    MarketDeployer: address(d.contracts?.MarketDeployer, "contracts.MarketDeployer"),
  };
  if (network.testnet) {
    contracts[token.contract] = address(d.contracts?.[token.contract], `contracts.${token.contract}`);
    contracts[TEST_TOKEN_LAUNCHER] = address(d.contracts?.[TEST_TOKEN_LAUNCHER], `contracts.${TEST_TOKEN_LAUNCHER}`);
  }
  if (network.quantumAccounts) {
    contracts[QUANTUM_FACTORY] = address(d.contracts?.[QUANTUM_FACTORY], `contracts.${QUANTUM_FACTORY}`);
  }
  if (network.runes) {
    contracts[RUNE_LAUNCHER] = address(d.contracts?.[RUNE_LAUNCHER], `contracts.${RUNE_LAUNCHER}`);
  }
  return {
    chainId: network.chainId,
    name: network.name,
    ...(network.testnet ? { testnet: true } : {}),
    rpcUrl: network.rpcUrl,
    explorerUrl: network.explorerUrl,
    nativeCurrency: network.nativeCurrency,
    deployBlock: d.deployBlock,
    marginToken: {
      symbol: token.symbol,
      decimals: MARGIN_DECIMALS,
      address: network.testnet ? contracts[token.contract] : address(solidityConstant(source, token.file, token.constant), "marginToken"),
    },
    contracts,
    external: {
      UniswapV3Factory: address(d.external?.UniswapV3Factory, "external.UniswapV3Factory"),
    },
  };
}

function abiFor(source, name) {
  const artifact = readJson(join(source, "contracts", "out", `${name}.sol`, `${name}.json`));
  if (!Array.isArray(artifact.abi)) fail(`The ${name} build output has no ABI`);
  return artifact.abi;
}

function link(network, value) {
  return `[\`${value}\`](${network.explorerAddressUrl}${value})`;
}

function readme(networks) {
  const sections = networks.map(({ network, addresses: a }) =>
    [
      `### ${network.name}`,
      "",
      "| | |",
      "| --- | --- |",
      `| Chain ID | ${network.chainId} |`,
      `| RPC | ${network.rpcUrl} |`,
      `| Explorer | ${network.explorerUrl} |`,
      `| Gas token | ${network.nativeCurrency.symbol} |`,
      `| Margin token | ${a.marginToken.symbol} ${link(network, a.marginToken.address)}${network.testnet ? ", with a faucet" : ""} |`,
      `| MarketFactory | ${link(network, a.contracts.MarketFactory)} |`,
      `| MarketDeployer | ${link(network, a.contracts.MarketDeployer)} |`,
      ...(network.testnet ? [`| ${TEST_TOKEN_LAUNCHER} | ${link(network, a.contracts[TEST_TOKEN_LAUNCHER])} |`] : []),
      ...(network.quantumAccounts ? [`| ${QUANTUM_FACTORY} | ${link(network, a.contracts[QUANTUM_FACTORY])} |`] : []),
      ...(network.runes ? [`| ${RUNE_LAUNCHER} | ${link(network, a.contracts[RUNE_LAUNCHER])} |`] : []),
      `| Uniswap v3 factory | ${link(network, a.external.UniswapV3Factory)} |`,
      `| Deploy block | ${a.deployBlock} |`,
      "",
      `Files: [\`${network.chainId}/addresses.json\`](${network.chainId}/addresses.json), [\`${network.chainId}/abis/\`](${network.chainId}/abis).`,
    ].join("\n"),
  );
  return `# Okean Perps deployments

Contract addresses and ABIs for every network Okean Perps runs on, for integrators. Each network
is a separate deployment with its own contracts and accounts; nothing moves between them.

Every file here is generated from [okean-perps](${SOURCE_REPOSITORY}), the source of truth for
the contracts and their deployments. \`source.json\` names the commit it was generated from.
Do not edit the files by hand.

## Networks

${sections.join("\n\n")}

## Layout

\`\`\`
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
\`\`\`

Robinhood Chain (4663) and Elysium (99901) are the mainnets. Elysium Testnet (99801) and
Robinhood Chain Testnet (46630) are for trying Okean Perps with test tokens; their
\`addresses.json\` has \`"testnet": true\`.

- \`MarketFactory\` launches markets and lists them: \`marketCount()\` and \`marketAt(index)\`.
  Indexers start reading its events at \`deployBlock\`.
- Each market is a \`PerpMarket\`. Its price comes from a \`PoolTwapAdapter\`, whose address the
  market returns from \`adapter()\`. Markets and adapters are created by the factory, so their
  addresses are read from the chain, not listed here.
- The margin token is the dollar stablecoin the factory returns from \`usdc()\`, with 6 decimals.
- \`MarketDeployer\` is only called by the factory.
- On a testnet the margin token is a test dollar token with 6 decimals: anyone can call
  \`claim()\` once a day for 25,000 of it, and \`nextClaimAt(account)\` says when the next claim is
  allowed (0 = now). \`TestTokenLauncher\` creates a test token with a pool to launch a market on.
- On the testnets, \`QuantumAccountFactory\` creates quantum accounts: wallets that trade on
  Okean Perps, where moving funds anywhere but into Okean markets takes a hash-based signature.
  \`createAccount(everydayKey, pubSeed, root, dailyCap)\` makes one account per key tree, at the
  address \`predictAddress(pubSeed, root)\` gives, and emits \`AccountCreated\`. Each account is a
  \`QuantumAccount\`; \`QuantumAccount.json\` is its ABI, and the factory's \`implementation()\` is
  the contract every account runs.
- On the testnets, \`RuneLauncher\` runs runes-style launches that end in a perp market:
  anyone calls \`etch(name, symbol, terms)\` to create a rune with fixed mint terms, and anyone
  calls \`mint(runeId, count)\` at the mint price, in the margin token. A rune that mints out is
  sealed with \`seal(runeId)\`, which opens its Uniswap v3 pool, and once the market factory's
  watch period is over \`openMarket(runeId)\` opens its Guarded perp market; \`status(runeId)\`
  says which stage it is at. A rune whose mint window ends first can be refunded with
  \`refund(runeId)\`. Runes are numbered from 1 to \`runeCount()\`.

## Use

\`\`\`
npm install @okeanperps/deployments
\`\`\`

\`\`\`js
import addresses from "@okeanperps/deployments/4663/addresses.json" with { type: "json" };
import marketAbi from "@okeanperps/deployments/4663/abis/PerpMarket.json" with { type: "json" };
\`\`\`

## Regenerate

From a clean, built checkout of okean-perps (\`forge build\` in its \`contracts/\` folder):

\`\`\`
node scripts/generate.mjs <okean-perps checkout>
\`\`\`

CI checks out the commit in \`source.json\`, builds it and runs
\`node scripts/generate.mjs --check\`, which fails if any file differs from what the script
produces.

## License

[MIT](LICENSE)
`;
}

function filesUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const args = process.argv.slice(2);
const check = args[0] === "--check";
const sourceArg = check ? args[1] : args[0];
if (!sourceArg || args.length !== (check ? 2 : 1)) {
  fail("usage: node scripts/generate.mjs [--check] <okean-perps checkout>");
}
const source = resolve(sourceArg);

const dirty = git(source, "status", "--porcelain", "--", "deployments", "contracts/src", "contracts/script");
if (dirty) fail("The okean-perps checkout has uncommitted changes in deployments/ or contracts/.");

const networks = NETWORKS.map((network) => ({ network, addresses: addressesFor(source, network) }));
const abiNamesUsed = [...new Set(NETWORKS.flatMap(abiNames))];
const abis = Object.fromEntries(abiNamesUsed.map((name) => [name, json(abiFor(source, name))]));

const expected = new Map();
for (const { network, addresses } of networks) {
  expected.set(`${network.chainId}/addresses.json`, json(addresses));
  for (const name of abiNames(network)) expected.set(`${network.chainId}/abis/${name}.json`, abis[name]);
}
expected.set("source.json", json({ repository: SOURCE_REPOSITORY, commit: git(source, "rev-parse", "HEAD") }));
expected.set("README.md", readme(networks));

const generatedDirs = networks.map(({ network }) => join(ROOT, String(network.chainId)));
const stale = generatedDirs
  .flatMap(filesUnder)
  .map((path) => relative(ROOT, path).split("\\").join("/"))
  .filter((path) => !expected.has(path));

if (check) {
  const wrong = [...expected].filter(([path, text]) => {
    const file = join(ROOT, path);
    return !existsSync(file) || readFileSync(file, "utf8") !== text;
  });
  for (const [path] of wrong) console.error(`differs: ${path}`);
  for (const path of stale) console.error(`not generated: ${path}`);
  if (wrong.length > 0 || stale.length > 0) {
    fail("The files differ from what scripts/generate.mjs produces. Run it and commit the result.");
  }
  console.log(`All ${expected.size} generated files match.`);
} else {
  for (const path of stale) rmSync(join(ROOT, path));
  for (const [path, text] of expected) {
    const file = join(ROOT, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  console.log(`Wrote ${expected.size} files.`);
}
