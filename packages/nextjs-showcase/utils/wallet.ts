/**
 * Get wallet provider with fallback priority
 * Priority: window.ethereum > OKX Wallet
 */
export function getWalletProvider(): any {
  if (typeof window === 'undefined') return null;
  
  // Try window.ethereum (MetaMask, etc.)
  if ((window as any).ethereum) {
    return (window as any).ethereum;
  }
  
  // Try OKX Wallet
  if ((window as any).okxwallet?.provider) {
    return (window as any).okxwallet.provider;
  }
  
  return null;
}

