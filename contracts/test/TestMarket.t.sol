// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {TestToken, TestUSDC, TestSwap} from "../src/TestMarket.sol";

contract TestMarketTest {
    function _setup() internal returns (TestUSDC usdc, TestToken stock, TestSwap swap) {
        usdc = new TestUSDC();
        stock = new TestToken("Test NVDA", "tNVDA", 18);
        swap = new TestSwap(usdc);
        stock.setMinter(address(swap));
        swap.setPrice(address(stock), 125e6);
        usdc.faucet();
        usdc.approve(address(swap), 5e6);
    }

    function test_buy_moves_usdc_and_mints_stock() public {
        (TestUSDC usdc, TestToken stock, TestSwap swap) = _setup();
        uint256 out = swap.buy(address(stock), 5e6, 0);
        require(out == 0.04e18, "amount");
        require(stock.balanceOf(address(this)) == out, "stock");
        require(usdc.balanceOf(address(this)) == 95e6, "usdc");
    }

    function test_buy_respects_min_out() public {
        (, TestToken stock, TestSwap swap) = _setup();
        try swap.buy(address(stock), 5e6, 1e18) {
            revert("should fail");
        } catch {}
    }

    function test_unlisted_stock_reverts() public {
        (,, TestSwap swap) = _setup();
        try swap.buy(address(1), 5e6, 0) {
            revert("should fail");
        } catch {}
    }

    function test_cannot_mint_stock_directly() public {
        (, TestToken stock,) = _setup();
        try stock.mint(address(this), 1e18) {
            revert("should fail");
        } catch {}
    }
}
