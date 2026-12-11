// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

// TESTNET ONLY. Pretend USDC, pretend stock tokens and a fixed-price swap, so
// the app's buy flow can be demonstrated with no real money. These tokens are
// not Coinbase tokenized stocks and have no value.

contract TestToken {
    string public name;
    string public symbol;
    uint8 public immutable decimals;
    address public immutable owner;
    address public minter;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(string memory name_, string memory symbol_, uint8 decimals_) {
        name = name_;
        symbol = symbol_;
        decimals = decimals_;
        owner = msg.sender;
        minter = msg.sender;
    }

    function setMinter(address minter_) external {
        require(msg.sender == owner, "not owner");
        minter = minter_;
    }

    function mint(address to, uint256 value) external {
        require(msg.sender == minter, "not minter");
        _mint(to, value);
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transfer(address to, uint256 value) external returns (bool) {
        _transfer(msg.sender, to, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(allowance[from][msg.sender] >= value, "allowance");
        allowance[from][msg.sender] -= value;
        _transfer(from, to, value);
        return true;
    }

    function _mint(address to, uint256 value) internal {
        totalSupply += value;
        balanceOf[to] += value;
        emit Transfer(address(0), to, value);
    }

    function _transfer(address from, address to, uint256 value) internal {
        require(balanceOf[from] >= value, "balance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
    }
}

// Anyone can take 100 test USDC at a time.
contract TestUSDC is TestToken("Test USD Coin", "tUSDC", 6) {
    function faucet() external {
        _mint(msg.sender, 100e6);
    }
}

contract TestSwap {
    TestToken public immutable usdc;
    address public immutable owner;
    // USDC (6 decimals) for one whole stock token (18 decimals).
    mapping(address => uint256) public priceOf;

    event Bought(address indexed buyer, address indexed stock, uint256 usdcIn, uint256 out);

    constructor(TestToken usdc_) {
        usdc = usdc_;
        owner = msg.sender;
    }

    function setPrice(address stock, uint256 price) external {
        require(msg.sender == owner, "not owner");
        priceOf[stock] = price;
    }

    function buy(address stock, uint256 usdcIn, uint256 minOut) external returns (uint256 out) {
        uint256 price = priceOf[stock];
        require(price > 0, "not listed");
        out = usdcIn * 1e18 / price;
        require(out > 0 && out >= minOut, "slippage");
        require(usdc.transferFrom(msg.sender, address(this), usdcIn), "payment");
        TestToken(stock).mint(msg.sender, out);
        emit Bought(msg.sender, stock, usdcIn, out);
    }
}
