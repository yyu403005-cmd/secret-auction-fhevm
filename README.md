# 🔒 Secret Auction

> Privacy-preserving auction system powered by Fully Homomorphic Encryption (FHEVM v0.9)

A decentralized auction platform where bids are encrypted on-chain and only the bidder can decrypt their own bid amount using their wallet signature.

---

## 🌟 Features

- **🔐 Encrypted Bids**: All bid amounts are encrypted using Fully Homomorphic Encryption before submission
- **⛓️ On-Chain Privacy**: Encrypted data lives on Ethereum Sepolia testnet, ensuring transparency without compromising privacy
- **🔓 User Decrypt**: Only you can decrypt and view your own bid using EIP-712 wallet signature
- **✨ Modern UI**: Beautiful, responsive interface built with Next.js 15 and Tailwind CSS

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and pnpm installed
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH (get from [Sepolia Faucet](https://sepoliafaucet.com/))

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd secret-auction-fhevm

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The app will be running at **http://localhost:3000**

---

## 🏗️ Architecture

### Smart Contract

- **Contract**: `SecretAuction.sol`
- **Network**: Ethereum Sepolia Testnet
- **Address**: `0x958E4d57fc0D23f9ccAdc05fBD0B4b5d3f67253D`
- **FHEVM Version**: v0.9.1
- **View on Etherscan**: [Contract Link](https://sepolia.etherscan.io/address/0x958E4d57fc0D23f9ccAdc05fBD0B4b5d3f67253D)

### Frontend

- **Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS
- **Wallet Integration**: RainbowKit + Wagmi
- **FHE SDK**: Zama Relayer SDK v0.3.0-5

### Key Technologies

- **FHEVM**: Fully Homomorphic Encryption for confidential smart contracts
- **ZamaEthereumConfig**: Pre-configured system contracts for FHEVM operations
- **userDecrypt**: Client-side decryption with EIP-712 signatures
- **Ethers.js v6**: Blockchain interaction library

---

## 🔒 How It Works

### 1. Submit Bid

1. Enter your bid amount (e.g., 100 ETH)
2. Click "Encrypt & Submit Bid"
3. Your bid is encrypted using FHEVM before leaving your browser
4. Encrypted data is submitted to the smart contract
5. Transaction is confirmed on Sepolia testnet

### 2. Decrypt Bid

1. Wait 10 seconds for permission synchronization
2. Click "Decrypt & View My Bid"
3. Sign an EIP-712 message with your wallet
4. The encrypted bid is decrypted using your signature
5. View your decrypted bid amount

### Technical Flow

```
User Input (Plaintext)
  ↓
Encrypt with FHEVM (Browser)
  ↓
Submit to Smart Contract (On-Chain)
  ↓
Store Encrypted Data (Blockchain)
  ↓
User Requests Decrypt
  ↓
Sign EIP-712 Message (Wallet)
  ↓
Decrypt with Relayer (Off-Chain)
  ↓
Display Result (Browser)
```

---

## 📂 Project Structure

```
secret-auction-fhevm/
├── packages/
│   ├── hardhat/                    # Smart contract workspace
│   │   ├── contracts/
│   │   │   └── SecretAuction.sol  # Main contract
│   │   ├── deploy/
│   │   │   └── deploy_secret_auction.ts
│   │   ├── hardhat.config.ts
│   │   └── package.json
│   │
│   └── nextjs-showcase/           # Frontend workspace
│       ├── app/
│       │   ├── layout.tsx         # Root layout with FHEVM SDK
│       │   ├── page.tsx           # Landing page
│       │   └── dapp/
│       │       └── page.tsx       # Main DApp interface
│       ├── components/
│       │   ├── ClientProviders.tsx
│       │   └── Providers.tsx      # RainbowKit config
│       ├── utils/
│       │   └── wallet.ts          # Provider utilities
│       ├── next.config.js         # CORS + Webpack config
│       └── package.json
│
├── package.json                   # Monorepo root
└── README.md
```

---

## 🛠️ Development

### Compile Contract

```bash
cd packages/hardhat
pnpm hardhat compile
```

### Deploy Contract

```bash
cd packages/hardhat
pnpm hardhat run deploy/deploy_secret_auction.ts --network sepolia
```

### Run Frontend

```bash
pnpm dev
# Opens http://localhost:3000
```

### Build for Production

```bash
pnpm build
```

---

## 🔐 Smart Contract API

### `submitBid(externalEuint32 encryptedBid, bytes calldata proof)`

Submit an encrypted bid to the auction.

- **Parameters**:
  - `encryptedBid`: Encrypted bid amount (euint32)
  - `proof`: Zero-knowledge proof for input verification
- **Emits**: `BidSubmitted(address bidder, uint256 timestamp)`

### `getMyBid() → bytes32`

Get your encrypted bid handle (for decryption).

- **Returns**: Encrypted bid handle
- **Requires**: Must have submitted a bid

### `hasUserBid(address user) → bool`

Check if a user has submitted a bid.

---

## 🔧 Configuration

### FHEVM System Contracts (Sepolia)

```typescript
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
```

### Required CORS Headers

```javascript
// next.config.js
{
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless'
}
```

---

## ⚠️ Important Notes

1. **Network**: This app uses **Sepolia testnet**. Make sure your wallet is connected to Sepolia.

2. **Decryption Timing**: After submitting a bid, wait for the 10-second countdown before decrypting. This allows permissions to sync with the relayer.

3. **Decryption Duration**: The decrypt operation takes 30-60 seconds. This is normal behavior as it involves cryptographic operations with the relayer.

4. **Auto-Retry**: If decryption fails with a 500 error, the app will automatically retry up to 3 times with increasing delays.

5. **Browser Compatibility**: For best results, use Chrome or Brave browser.

---

## 📸 Screenshots

### Landing Page
![Landing Page](https://via.placeholder.com/800x400?text=Secret+Auction+Landing+Page)

### DApp Interface
![DApp Interface](https://via.placeholder.com/800x400?text=Submit+Encrypted+Bid)

### Decrypted Result
![Decrypted Result](https://via.placeholder.com/800x400?text=View+Decrypted+Bid)

---

## 🔗 Links

- **FHEVM Documentation**: https://docs.zama.org/fhevm
- **Contract Addresses**: https://docs.zama.org/protocol/solidity-guides/smart-contract/configure/contract_addresses
- **RainbowKit**: https://www.rainbowkit.com/docs
- **Wagmi**: https://wagmi.sh/
- **Next.js**: https://nextjs.org/docs

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🎯 Roadmap

- [x] FHEVM v0.9 integration
- [x] Encrypted bid submission
- [x] User decrypt functionality
- [x] Modern responsive UI
- [ ] Multiple auction support
- [ ] Bid comparison (without revealing amounts)
- [ ] Auction time limits
- [ ] Winner selection mechanism

---

**Built with ❤️ using FHEVM v0.9**

