// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {HotelSearchRegistry} from "../src/HotelSearchRegistry.sol";

contract Deploy is Script {
    function run() external {
        uint256 pk = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(pk);
        HotelSearchRegistry registry = new HotelSearchRegistry();
        vm.stopBroadcast();
        console2.log("HotelSearchRegistry deployed at:", address(registry));
    }
}
