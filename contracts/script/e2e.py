"""Check the Base Sepolia deployment and make one real $1 test buy.

Needs the app running in testnet mode (APP, default http://localhost:3000) and
the throwaway key in .env.testnet.local. Run from the repo root.
"""
import json, os, subprocess, urllib.request
env = dict(l.strip().split("=", 1) for l in open(".env.testnet.local") if "=" in l and not l.startswith("#"))
KEY, ME = env["DEPLOYER_PRIVATE_KEY"], env["DEPLOYER_ADDRESS"]
RPC = os.environ.get("RPC", "https://sepolia.base.org")
APP = os.environ.get("APP", "http://localhost:3000")
source = open("src/lib/constant.ts").read()
m = json.loads(source[source.index("} = {", source.index("TEST_MARKET:")) + 4 :].strip().rstrip(";"))
s = m["stocks"]["NVDAc"]
def api(path, body=None):
    req = urllib.request.Request(APP + path, data=json.dumps(body).encode() if body else None, headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=90))
def cast(*a):
    p = subprocess.run(["cast", *a, "--rpc-url", RPC], capture_output=True, text=True)
    if p.returncode: raise SystemExit(p.stderr[:400])
    return p.stdout.strip()
def send(to, *a):
    out = json.loads(cast("send", to, *a, "--private-key", KEY, "--json"))
    print("  status", out["status"], out["transactionHash"]); return out
if cast("chain-id") != "84532":
    raise SystemExit("This is not Base Sepolia.")
for symbol, stock in m["stocks"].items():
    assert cast("call", stock["token"], "minter()(address)").lower() == m["swap"].lower(), f"{symbol}: swap cannot mint"
    assert int(cast("call", m["swap"], "priceOf(address)(uint256)", stock["token"]).split()[0]) > 0, f"{symbol}: no price"
print("deployment ok:", len(m["stocks"]), "stocks listed")
before = int(cast("call", s["token"], "balanceOf(address)(uint256)", ME).split()[0])
q = api(f"/api/quote?token={s['mainnet']}&usd=1")["quote"]
print("quote", round(q["tokenOut"], 6), q["venue"])
b = api("/api/swap", {"token": s["mainnet"], "usd": 1, "userAddress": ME})
print("faucet"); send(m["usdc"], "faucet()")
print("approve"); send(m["usdc"], "approve(address,uint256)", b["spender"], b["usdcAmount"])
print("buy"); send(b["tx"]["to"], b["tx"]["data"])
after = int(cast("call", s["token"], "balanceOf(address)(uint256)", ME).split()[0])
assert after > before, "no stock received"
print("PASS: received", (after - before) / 1e18, "test NVDA")
