'use client';

import React, { useEffect } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useWalletStore } from '@/stores/walletStore';
import { WalletButton } from './WalletButton';
import { WalletConnectionProps } from '@/types';

interface WalletConnectionComponentProps extends WalletConnectionProps {
  className?: string;
  showBalance?: boolean;
  showAddress?: boolean;
  autoConnect?: boolean;
}

export function WalletConnection({ 
  onConnect,
  onDisconnect,
  className = '',
  showBalance = true,
  showAddress = true,
  autoConnect = true,
}: WalletConnectionComponentProps) {
  const { connected, publicKey, connect } = useWallet();
  const { 
    setConnected, 
    setPublicKey, 
    lastConnectedWallet,
  } = useWalletStore();

  // Sync wallet state with store
  useEffect(() => {
    setConnected(connected);
    setPublicKey(publicKey);
  }, [connected, publicKey, setConnected, setPublicKey]);

  // Handle connection events
  useEffect(() => {
    if (connected && publicKey) {
      onConnect(publicKey);
    }
  }, [connected, publicKey, onConnect]);

  // Handle disconnection events
  useEffect(() => {
    if (!connected) {
      onDisconnect();
    }
  }, [connected, onDisconnect]);

  // Auto-connect to last used wallet
  useEffect(() => {
    if (autoConnect && !connected && lastConnectedWallet) {
      connect().catch(console.error);
    }
  }, [autoConnect, connected, lastConnectedWallet, connect]);

  return (
    <div className={`wallet-connection ${className}`}>
      <WalletButton 
        showBalance={showBalance}
        showAddress={showAddress}
        variant="primary"
        size="md"
      />
    </div>
  );
}

// Wallet status indicator component
export function WalletStatus() {
  const { connected, publicKey, balance, isConnecting, error } = useWallet();

  if (isConnecting) {
    return (
      <div className="flex items-center space-x-2 text-yellow-600">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
        <span className="text-sm">Connecting wallet...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center space-x-2 text-red-600">
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <span className="text-sm">Wallet error</span>
      </div>
    );
  }

  if (connected && publicKey) {
    return (
      <div className="flex items-center space-x-2 text-green-600">
        <div className="h-2 w-2 bg-green-600 rounded-full"></div>
        <span className="text-sm">Wallet connected</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 text-gray-500">
      <div className="h-2 w-2 bg-gray-400 rounded-full"></div>
      <span className="text-sm">Wallet not connected</span>
    </div>
  );
}

// Wallet info card component
export function WalletInfo() {
  const { connected, publicKey, balance, refreshBalance } = useWallet();

  if (!connected || !publicKey) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 text-center">
        <p className="text-gray-500">No wallet connected</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Wallet Info</h3>
        <WalletStatus />
      </div>
      
      <div className="space-y-2">
        <div>
          <label className="text-sm font-medium text-gray-500">Address</label>
          <p className="font-mono text-sm break-all">{publicKey.toString()}</p>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-500">Balance</label>
            <p className="text-lg font-semibold">{balance.toFixed(4)} SOL</p>
          </div>
          
          <button
            onClick={refreshBalance}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}