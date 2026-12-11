"""Deploy the test market to Base Sepolia and record the addresses for the app.

Reads the throwaway key from .env.testnet.local and starting prices from the
running app (APP, default http://localhost:3000). Run from the repo root.
"""
import json, os, subprocess, urllib.request

RPC = os.environ.get("RPC", "https://sepolia.base.org")
APP = os.environ.get("APP", "http://localhost:3000")
TICKERS = ["NVDA", "TSLA", "AAPL", "META", "MSTR", "AMZN", "GOOGL", "MSFT", "SNDK", "BE", "HOOD", "SPCX"]

env = dict(l.strip().split("=", 1) for l in open(".env.testnet.local") if "=" in l and not l.startswith("#"))
# Passed through the environment so the key never shows in a process list.
os.environ["ETH_PRIVATE_KEY"] = env["DEPLOYER_PRIVATE_KEY"]
os.environ["ETH_RPC_URL"] = RPC
os.environ["ETH_FROM"] = env["DEPLOYER_ADDRESS"]

def run(*args):
    p = subprocess.run(args, capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(f"{args[0]} {args[1]} failed: {p.stderr.strip()[:500]}")
    return p.stdout

def create(contract, *args):
    cmd = ["forge", "create", "--root", "contracts", f"src/TestMarket.sol:{contract}", "--broadcast", "--json",
           "--private-key", os.environ["ETH_PRIVATE_KEY"]]
    if args:
        cmd += ["--constructor-args", *args]
    out = run(*cmd)
    return json.loads(out[out.index("{"):])["deployedTo"]

def send(to, sig, *args):
    run("cast", "send", to, sig, *args, "--private-key", os.environ["ETH_PRIVATE_KEY"])

if run("cast", "chain-id").strip() != "84532":
    raise SystemExit("Refusing to deploy: this is not Base Sepolia.")
quotes = json.load(urllib.request.urlopen(f"{APP}/api/desk?demo=1", timeout=120))["quotes"]

usdc = create("TestUSDC")
swap = create("TestSwap", usdc)
print("usdc", usdc, "swap", swap, flush=True)
stocks = {}
for t in TICKERS:
    q = quotes.get(t)
    if not q:
        print("no price, skipped", t)
        continue
    token = create("TestToken", f"Test {t}", f"t{t}", "18")
    send(token, "setMinter(address)", swap)
    send(swap, "setPrice(address,uint256)", token, str(round(q["priceUsd"] * 1_000_000)))
    stocks[q["symbol"]] = {"mainnet": q["address"], "token": token}
    print(t, token, q["priceUsd"], flush=True)

path = "src/lib/constant.ts"
source = open(path).read()
head = source[: source.index("} = {", source.index("TEST_MARKET:")) + 4]
open(path, "w").write(head + json.dumps({"usdc": usdc, "swap": swap, "stocks": stocks}, indent=2) + ";\n")
