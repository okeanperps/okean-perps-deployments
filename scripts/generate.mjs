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
 * The live networks, in the order the app lists them. The testnet is added once it is deployed.
 * The margin token's address is read from the deploy script's constants in okean-perps, which
 * cite each chain's official token list.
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
];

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
  return {
    chainId: network.chainId,
    name: network.name,
    rpcUrl: network.rpcUrl,
    explorerUrl: network.explorerUrl,
    nativeCurrency: network.nativeCurrency,
    deployBlock: d.deployBlock,
    marginToken: {
      symbol: network.marginToken.symbol,
      decimals: MARGIN_DECIMALS,
      address: address(solidityConstant(source, network.marginToken.file, network.marginToken.constant), "marginToken"),
    },
    contracts: {
      MarketFactory: address(d.contracts?.MarketFactory, "contracts.MarketFactory"),
      MarketDeployer: address(d.contracts?.MarketDeployer, "contracts.MarketDeployer"),
    },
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
      `| Margin token | ${a.marginToken.symbol} ${link(network, a.marginToken.address)} |`,
      `| MarketFactory | ${link(network, a.contracts.MarketFactory)} |`,
      `| MarketDeployer | ${link(network, a.contracts.MarketDeployer)} |`,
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
source.json        the okean-perps commit these files come from
\`\`\`

- \`MarketFactory\` launches markets and lists them: \`marketCount()\` and \`marketAt(index)\`.
  Indexers start reading its events at \`deployBlock\`.
- Each market is a \`PerpMarket\`. Its price comes from a \`PoolTwapAdapter\`, whose address the
  market returns from \`adapter()\`. Markets and adapters are created by the factory, so their
  addresses are read from the chain, not listed here.
- The margin token is the dollar stablecoin the factory returns from \`usdc()\`, with 6 decimals.
- \`MarketDeployer\` is only called by the factory.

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
const abis = Object.fromEntries(ABIS.map((name) => [name, json(abiFor(source, name))]));

const expected = new Map();
for (const { network, addresses } of networks) {
  expected.set(`${network.chainId}/addresses.json`, json(addresses));
  for (const name of ABIS) expected.set(`${network.chainId}/abis/${name}.json`, abis[name]);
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
