// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title SecretAuction
 * @notice A privacy-preserving auction system where bids are encrypted on-chain
 * @dev Users submit encrypted bids and can decrypt their own bids using userDecrypt
 */
contract SecretAuction is ZamaEthereumConfig {
    // Mapping from user address to their encrypted bid
    mapping(address => euint32) public userBids;
    
    // Track whether a user has submitted a bid
    mapping(address => bool) public hasBid;
    
    // Track bid submission timestamps
    mapping(address => uint256) public bidTimestamp;
    
    // Event emitted when a bid is submitted
    event BidSubmitted(address indexed bidder, uint256 timestamp);
    
    /**
     * @notice Submit an encrypted bid
     * @param encryptedBid The encrypted bid amount (externalEuint32)
     * @param proof Zero-knowledge proof for the encrypted input
     */
    function submitBid(
        externalEuint32 encryptedBid,
        bytes calldata proof
    ) external {
        // Convert external encrypted input to internal encrypted value
        euint32 bid = FHE.fromExternal(encryptedBid, proof);
        
        // Store the encrypted bid
        userBids[msg.sender] = bid;
        hasBid[msg.sender] = true;
        bidTimestamp[msg.sender] = block.timestamp;
        
        // Critical: Grant both permissions
        FHE.allowThis(bid);         // Contract can access the handle
        FHE.allow(bid, msg.sender); // User can decrypt the value
        
        emit BidSubmitted(msg.sender, block.timestamp);
    }
    
    /**
     * @notice Get your encrypted bid handle
     * @return bytes32 The encrypted bid handle (for userDecrypt)
     */
    function getMyBid() external view returns (bytes32) {
        require(hasBid[msg.sender], "No bid submitted yet");
        return FHE.toBytes32(userBids[msg.sender]);
    }
    
    /**
     * @notice Check if a user has submitted a bid
     * @param user The address to check
     * @return bool True if the user has submitted a bid
     */
    function hasUserBid(address user) external view returns (bool) {
        return hasBid[user];
    }
    
    /**
     * @notice Get bid submission timestamp
     * @return uint256 The timestamp when the bid was submitted
     */
    function getMyBidTimestamp() external view returns (uint256) {
        require(hasBid[msg.sender], "No bid submitted yet");
        return bidTimestamp[msg.sender];
    }
}

