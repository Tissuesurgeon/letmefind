// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {HotelSearchRegistry} from "../src/HotelSearchRegistry.sol";

contract HotelSearchRegistryTest is Test {
    HotelSearchRegistry internal registry;
    address internal alice = address(0xA11CE);

    function setUp() public {
        registry = new HotelSearchRegistry();
        vm.deal(alice, 10 ether);
    }

    function test_saveAndGetSearch() public {
        bytes32 hash = keccak256("search-1");
        vm.prank(alice);
        registry.saveSearch("Dubai", 600, "Marina Bay Hotel", 95, hash);

        HotelSearchRegistry.SearchRecord memory record = registry.getSearch(hash);
        assertEq(record.user, alice);
        assertEq(record.destination, "Dubai");
        assertEq(record.budget, 600);
        assertEq(record.recommendedHotel, "Marina Bay Hotel");
        assertEq(record.confidence, 95);
        assertEq(record.searchHash, hash);
        assertGt(record.timestamp, 0);
    }

    function test_getUserSearches() public {
        vm.startPrank(alice);
        registry.saveSearch("Dubai", 600, "Hotel A", 90, keccak256("a"));
        registry.saveSearch("Bali", 450, "Hotel B", 88, keccak256("b"));
        vm.stopPrank();

        HotelSearchRegistry.SearchRecord[] memory rows = registry.getUserSearches(alice);
        assertEq(rows.length, 2);
        assertEq(rows[0].destination, "Dubai");
        assertEq(rows[1].destination, "Bali");
    }

    function test_revertDuplicateHash() public {
        bytes32 hash = keccak256("dup");
        vm.prank(alice);
        registry.saveSearch("Dubai", 600, "Hotel A", 90, hash);

        vm.prank(alice);
        vm.expectRevert("Hash exists");
        registry.saveSearch("Dubai", 600, "Hotel A", 90, hash);
    }

    function test_revertInvalidConfidence() public {
        vm.prank(alice);
        vm.expectRevert("Confidence > 100");
        registry.saveSearch("Dubai", 600, "Hotel A", 101, keccak256("x"));
    }

    function test_buyCreditsPack() public {
        vm.prank(alice);
        registry.buyCredits{value: 0.5 ether}();
        assertEq(registry.creditsOf(alice), 10);
    }

    function test_buyCreditsWrongPriceReverts() public {
        vm.prank(alice);
        vm.expectRevert("Pack is 0.5 MON");
        registry.buyCredits{value: 0.4 ether}();
    }

    function test_spendCredit() public {
        vm.startPrank(alice);
        registry.buyCredits{value: 0.5 ether}();
        registry.spendCredit();
        vm.stopPrank();
        assertEq(registry.creditsOf(alice), 9);
    }

    function test_spendWithNoCreditsReverts() public {
        vm.prank(alice);
        vm.expectRevert("No credits");
        registry.spendCredit();
    }

    function test_refundCreditRestoresBalance() public {
        bytes32 spendTx = keccak256("spend-1");
        vm.startPrank(alice);
        registry.buyCredits{value: 0.5 ether}();
        registry.spendCredit();
        vm.stopPrank();
        assertEq(registry.creditsOf(alice), 9);

        registry.refundCredit(alice, spendTx);
        assertEq(registry.creditsOf(alice), 10);
        assertTrue(registry.isSpendSettled(spendTx));
    }

    function test_refundCreditTwiceReverts() public {
        bytes32 spendTx = keccak256("spend-2");
        vm.prank(alice);
        registry.buyCredits{value: 0.5 ether}();
        vm.prank(alice);
        registry.spendCredit();

        registry.refundCredit(alice, spendTx);
        vm.expectRevert("Already settled");
        registry.refundCredit(alice, spendTx);
    }

    function test_settleSpendBlocksRefund() public {
        bytes32 spendTx = keccak256("spend-3");
        vm.prank(alice);
        registry.buyCredits{value: 0.5 ether}();
        vm.prank(alice);
        registry.spendCredit();

        registry.settleSpend(spendTx);
        assertEq(registry.creditsOf(alice), 9);
        vm.expectRevert("Already settled");
        registry.refundCredit(alice, spendTx);
    }

    function test_refundOnlyOwner() public {
        bytes32 spendTx = keccak256("spend-4");
        vm.prank(alice);
        vm.expectRevert("Not owner");
        registry.refundCredit(alice, spendTx);
    }
}
