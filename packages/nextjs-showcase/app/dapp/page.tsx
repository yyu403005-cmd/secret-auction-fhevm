'use client';

import { useState, useEffect, useRef } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { ethers, BrowserProvider } from 'ethers';

// Contract configuration
const CONTRACT_ADDRESS = '0x958E4d57fc0D23f9ccAdc05fBD0B4b5d3f67253D';
const CONTRACT_ABI = [
  {
    "inputs": [
      { "internalType": "bytes32", "name": "encryptedBid", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "submitBid",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getMyBid",
    "outputs": [{ "internalType": "bytes32", "name": "", "type": "bytes32" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "hasBid",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "bidder", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "BidSubmitted",
    "type": "event"
  }
];

// FHEVM v0.9 Configuration
const FHEVM_CONFIG = {
  chainId: 11155111,
  aclContractAddress: '0xf0Ffdc93b7E186bC2f8CB3dAA75D86d1930A433D',
  kmsContractAddress: '0xbE0E383937d564D7FF0BC3b46c51f0bF8d5C311A',
  inputVerifierContractAddress: '0xBBC1fFCdc7C316aAAd72E807D9b0272BE8F84DA0',
  verifyingContractAddressDecryption: '0x5D8BD78e2ea6bbE41f26dFe9fdaEAa349e077478',
  verifyingContractAddressInputVerification: '0x483b9dE06E4E4C7D35CCf5837A1668487406D955',
  gatewayChainId: 10901,
  relayerUrl: 'https://relayer.testnet.zama.org',
};

export default function DAppPage() {
  const { isConnected, address } = useAccount();
  const { data: walletClient } = useWalletClient();
  
  const [fhevmInstance, setFhevmInstance] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [bidAmount, setBidAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptedBid, setDecryptedBid] = useState<number | null>(null);
  const [canDecrypt, setCanDecrypt] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  const isInitializingRef = useRef(false);

  // Initialize FHEVM
  useEffect(() => {
    if (!isConnected || !address || !walletClient || isInitializingRef.current || fhevmInstance) {
      return;
    }

    const initFhevm = async () => {
      isInitializingRef.current = true;
      setIsInitializing(true);
      setError(null);

      try {
        if (!(window as any).relayerSDK) {
          throw new Error('Relayer SDK not loaded');
        }

        // Initialize SDK first
        await (window as any).relayerSDK.initSDK();

        // Create FHEVM instance
        const instance = await (window as any).relayerSDK.createInstance({
          ...FHEVM_CONFIG,
          network: walletClient as any,
        });

        setFhevmInstance(instance);
        console.log('✅ FHEVM initialized successfully');
      } catch (e: any) {
        setError(e.message);
        console.error('❌ FHEVM init failed:', e);
        isInitializingRef.current = false;
      } finally {
        setIsInitializing(false);
      }
    };

    initFhevm();
  }, [isConnected, address, walletClient, fhevmInstance]);

  // Submit encrypted bid
  const handleSubmitBid = async () => {
    if (!fhevmInstance || !walletClient || !bidAmount) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const amount = parseInt(bidAmount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Please enter a valid bid amount');
      }

      // 1. Encrypt the bid
      const input = fhevmInstance.createEncryptedInput(CONTRACT_ADDRESS, address);
      input.add32(amount);
      const encryptedInput = await input.encrypt();

      // 2. Submit to contract
      const provider = new BrowserProvider(walletClient as any);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      const tx = await contract.submitBid(
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );

      console.log('⏳ Transaction submitted:', tx.hash);
      await tx.wait();
      console.log('✅ Transaction confirmed!');

      // Start countdown before allowing decrypt
      setCountdown(10);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanDecrypt(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (e: any) {
      setError(e.message || 'Failed to submit bid');
      console.error('❌ Submit error:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Decrypt bid using userDecrypt
  const handleDecryptBid = async (retryCount = 0) => {
    if (!fhevmInstance || !walletClient) return;

    setIsDecrypting(true);
    setError(null);

    try {
      const provider = new BrowserProvider(walletClient as any);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // 1. Get encrypted handle from contract
      const encryptedHandle = await contract.getMyBid();

      // 2. Generate keypair
      const keypair = fhevmInstance.generateKeypair();

      // 3. Prepare decrypt parameters
      const handleContractPairs = [
        { handle: encryptedHandle, contractAddress: CONTRACT_ADDRESS }
      ];
      const startTimeStamp = Math.floor(Date.now() / 1000).toString();
      const durationDays = "10";
      const contractAddresses = [CONTRACT_ADDRESS];

      // 4. Create EIP-712 message
      const eip712 = fhevmInstance.createEIP712(
        keypair.publicKey,
        contractAddresses,
        startTimeStamp,
        durationDays
      );

      // 5. Sign message
      const typesWithoutDomain = { ...eip712.types };
      delete typesWithoutDomain.EIP712Domain;

      console.log('✍️ Requesting signature...');
      const signature = await signer.signTypedData(
        eip712.domain,
        typesWithoutDomain,
        eip712.message
      );
      console.log('✅ Signature received');

      // 6. Decrypt with timeout
      console.log('🔓 Calling userDecrypt... (this may take 30-60 seconds)');
      
      const decryptPromise = fhevmInstance.userDecrypt(
        handleContractPairs,
        keypair.privateKey,
        keypair.publicKey,
        signature.replace("0x", ""),
        contractAddresses,
        address,
        startTimeStamp,
        durationDays
      );

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Decryption timeout')), 60000)
      );

      const decryptedResults = await Promise.race([decryptPromise, timeoutPromise]);
      const decryptedValue = (decryptedResults as any)[encryptedHandle];

      console.log('✅ Decrypted result:', decryptedValue);
      setDecryptedBid(decryptedValue);

    } catch (e: any) {
      // Auto-retry on 500 error
      if (e.message?.includes('500') && retryCount < 3) {
        const waitTime = (retryCount + 1) * 10;
        console.log(`⚠️ Retry ${retryCount + 1}/3 after ${waitTime}s...`);
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
        return handleDecryptBid(retryCount + 1);
      }
      
      setError(e.message || 'Failed to decrypt bid');
      console.error('❌ Decrypt error:', e);
    } finally {
      setIsDecrypting(false);
    }
  };

  // Loading states
  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">
            🔒 Secret Auction
          </h1>
          <ConnectButton />
        </div>
      </div>
    );
  }

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700 dark:text-gray-300">Initializing FHEVM...</p>
        </div>
      </div>
    );
  }

  // Main UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            🔒 Secret Auction
          </h1>
          <ConnectButton />
        </div>

        {/* Main Card */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            {/* Status Indicator */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  FHEVM Ready
                </span>
              </div>
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                View Contract ↗
              </a>
            </div>

            {/* Input Section */}
            {!canDecrypt && decryptedBid === null && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Bid Amount (ETH)
                  </label>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    placeholder="Enter your bid amount"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-lg"
                    disabled={isSubmitting}
                  />
                </div>

                <button
                  onClick={handleSubmitBid}
                  disabled={isSubmitting || !bidAmount}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 disabled:hover:scale-100 text-lg"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </span>
                  ) : (
                    '🔐 Encrypt & Submit Bid'
                  )}
                </button>

                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  Your bid will be encrypted using FHE before submission
                </p>
              </div>
            )}

            {/* Countdown Section */}
            {countdown > 0 && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl">
                <p className="text-center text-amber-900 dark:text-amber-200">
                  ⏳ Syncing permissions... Please wait {countdown} seconds
                </p>
              </div>
            )}

            {/* Decrypt Button */}
            {canDecrypt && decryptedBid === null && (
              <button
                onClick={() => handleDecryptBid()}
                disabled={isDecrypting}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 disabled:hover:scale-100 text-lg"
              >
                {isDecrypting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Decrypting... (30-60 seconds)
                  </span>
                ) : (
                  '🔓 Decrypt & View My Bid'
                )}
              </button>
            )}

            {/* Result Section */}
            {decryptedBid !== null && (
              <div className="space-y-6">
                <div className="p-6 bg-green-50 dark:bg-green-900/20 border-2 border-green-500 rounded-xl text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Your Decrypted Bid
                  </p>
                  <p className="text-5xl font-bold text-green-600 dark:text-green-400">
                    {decryptedBid} ETH
                  </p>
                </div>

                <button
                  onClick={() => {
                    setDecryptedBid(null);
                    setCanDecrypt(false);
                    setBidAmount('');
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Submit Another Bid
                </button>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
                <p className="text-red-700 dark:text-red-300 text-sm">
                  ❌ {error}
                </p>
              </div>
            )}

            {/* Info Box */}
            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
              <p className="text-sm text-blue-900 dark:text-blue-200 font-semibold mb-2">
                ℹ️ How it works:
              </p>
              <ul className="text-xs text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
                <li>Your bid is encrypted using FHE before leaving your browser</li>
                <li>Encrypted data is stored on Ethereum Sepolia blockchain</li>
                <li>Only you can decrypt and view your own bid amount</li>
                <li>Decryption requires your wallet signature (EIP-712)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';

