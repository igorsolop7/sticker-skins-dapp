'use client';

import { useWallet as useSolanaWallet, useConnection } from '@solana/wallet-adapter-react';
import { useCallback, useEffect, useState } from 'react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { WalletState, WalletError } from '@/types';
import { ERROR_MESSAGES } from '@/utils/constants';

export interface UseWalletReturn extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  isConnecting: boolean;
  error: WalletError | null;
  clearError: () => void;
}

export function useWallet(): UseWalletReturn {
  const { 
    wallet, 
    publicKey, 
    connected, 
    connecting, 
    connect: walletConnect, 
    disconnect: walletDisconnect,
  } = useSolanaWallet();
  
  const { connection } = useConnection();
  
  // Local state
  const [balance, setBalance] = useState<number>(0);
  const [error, setError] = useState<WalletError | null>(null);
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);

  // Clear error helper
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh wallet balance
  const refreshBalance = useCallback(async () => {
    if (!publicKey || !connected) {
      setBalance(0);
      return;
    }

    try {
      setIsRefreshingBalance(true);
      const lamports = await connection.getBalance(publicKey);
      setBalance(lamports / LAMPORTS_PER_SOL);
      clearError();
    } catch (err) {
      console.error('Failed to fetch balance:', err);
      setError({
        message: 'Failed to fetch wallet balance',
        code: 'BALANCE_FETCH_ERROR',
        connectionIssue: true,
        details: err,
      });
    } finally {
      setIsRefreshingBalance(false);
    }
  }, [publicKey, connected, connection, clearError]);

  // Connect wallet with error handling
  const connect = useCallback(async () => {
    try {
      clearError();
      await walletConnect();
    } catch (err: unknown) {
      console.error('Wallet connection failed:', err);
      
      let errorMessage: string = ERROR_MESSAGES.WALLET_NOT_CONNECTED;
      let connectionIssue = false;
      
      // Handle specific wallet errors
      const error = err as Error & { name?: string };
      if (error.name === 'WalletNotReadyError') {
        errorMessage = 'Wallet is not ready. Please install or unlock your wallet.';
      } else if (error.name === 'WalletNotFoundError') {
        errorMessage = 'Wallet not found. Please install a Solana wallet.';
      } else if (error.name === 'WalletConnectionError') {
        errorMessage = 'Failed to connect to wallet. Please try again.';
        connectionIssue = true;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError({
        message: errorMessage,
        code: error.name || 'WALLET_CONNECTION_ERROR',
        walletType: wallet?.adapter?.name,
        connectionIssue,
        details: err,
      });
    }
  }, [walletConnect, wallet, clearError]);

  // Disconnect wallet with error handling
  const disconnect = useCallback(async () => {
    try {
      clearError();
      await walletDisconnect();
      setBalance(0);
    } catch (err: unknown) {
      console.error('Wallet disconnection failed:', err);
      setError({
        message: 'Failed to disconnect wallet',
        code: 'WALLET_DISCONNECTION_ERROR',
        walletType: wallet?.adapter?.name,
        connectionIssue: false,
        details: err,
      });
    }
  }, [walletDisconnect, wallet, clearError]);

  // Auto-refresh balance when wallet connects or publicKey changes
  useEffect(() => {
    if (connected && publicKey) {
      refreshBalance();
    } else {
      setBalance(0);
    }
  }, [connected, publicKey, refreshBalance]);

  // Set up balance refresh interval
  useEffect(() => {
    if (!connected || !publicKey) return;

    const interval = setInterval(() => {
      refreshBalance();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [connected, publicKey, refreshBalance]);

  return {
    connected,
    publicKey,
    balance,
    connect,
    disconnect,
    refreshBalance,
    isConnecting: connecting || isRefreshingBalance,
    error,
    clearError,
  };
}