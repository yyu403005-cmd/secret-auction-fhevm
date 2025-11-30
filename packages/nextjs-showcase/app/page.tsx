import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-6">
              🔒 Secret Auction
            </h1>
            <p className="text-2xl text-gray-700 dark:text-gray-300 mb-4">
              Privacy-Preserving Auction System
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Built with FHEVM v0.9 - Your bids are encrypted on-chain and only you can decrypt them
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="text-4xl mb-4">🔐</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Encrypted Bids
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                All bids are encrypted using Fully Homomorphic Encryption
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="text-4xl mb-4">⛓️</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                On-Chain Privacy
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Your encrypted data lives on Ethereum Sepolia testnet
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="text-4xl mb-4">🔓</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                User Decrypt
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Only you can decrypt and view your own bid amount
              </p>
            </div>
          </div>

          {/* CTA */}
          <Link 
            href="/dapp"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl px-12 py-4 rounded-full shadow-lg transition-all transform hover:scale-105"
          >
            Launch App →
          </Link>

          {/* Tech Stack */}
          <div className="mt-16 text-sm text-gray-500 dark:text-gray-400">
            <p className="mb-2">Built with</p>
            <p>FHEVM v0.9 • Next.js 15 • RainbowKit • Tailwind CSS</p>
          </div>
        </div>
      </div>
    </main>
  )
}

