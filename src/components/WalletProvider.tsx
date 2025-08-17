'use client';

import React, { useMemo } from 'react';
import {
  ConnectionProvider,
  WalletProvider as SolanaWalletProvider,
} from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  TorusWalletAdapter,
  LedgerWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import { config, getRpcUrl } from '@/lib/config';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

interface WalletProviderProps {
  children: React.ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  // Get the network from config
  const network = config.solana.network as WalletAdapterNetwork;
  
  // Get the RPC endpoint
  const endpoint = useMemo(() => {
    // Use custom RPC URL if provided, otherwise use default for network
    if (config.solana.rpcUrl && config.solana.rpcUrl !== getRpcUrl()) {
      return config.solana.rpcUrl;
    }
    
    // Use clusterApiUrl for standard networks
    if (network === WalletAdapterNetwork.Mainnet || 
        network === WalletAdapterNetwork.Devnet || 
        network === WalletAdapterNetwork.Testnet) {
      return clusterApiUrl(network);
    }
    
    // Fallback to configured RPC URL
    return getRpcUrl();
  }, [network]);

  // Configure supported wallets
  const wallets = useMemo(
    () => [
      // Phantom is the most popular Solana wallet
      new PhantomWalletAdapter(),
      // Solflare is another popular option
      new SolflareWalletAdapter({ network }),
      // Torus for web-based wallet
      new TorusWalletAdapter(),
      // Ledger for hardware wallet support
      new LedgerWalletAdapter(),
    ],
    [network]
  );

  return (
    <ConnectionProvider 
      endpoint={endpoint}
      config={{
        commitment: config.solana.commitment,
        wsEndpoint: endpoint.replace('https://', 'wss://').replace('http://', 'ws://'),
      }}
    >
      <SolanaWalletProvider 
        wallets={wallets} 
        autoConnect={true}
        onError={(error) => {
          console.error('Wallet error:', error);
        }}
      >
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
}