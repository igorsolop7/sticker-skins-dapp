'use client';

import React, { useCallback } from 'react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@/hooks/useWallet';
import { truncateAddress } from '@/utils';

interface WalletButtonProps {
  className?: string;
  showBalance?: boolean;
  showAddress?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function WalletButton({ 
  className = '',
  showBalance = true,
  showAddress = true,
  variant = 'primary',
  size = 'md'
}: WalletButtonProps) {
  const { connected, publicKey, balance, disconnect, isConnecting, error } = useWallet();
  const { setVisible } = useWalletModal();

  const handleClick = useCallback(async () => {
    if (connected) {
      await disconnect();
    } else {
      // Show wallet selection modal
      setVisible(true);
    }
  }, [connected, disconnect, setVisible]);

  // Base button styles
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // Variant styles
  const variantStyles = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500',
  };

  const buttonStyles = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`;

  // Loading state
  if (isConnecting) {
    return (
      <button 
        className={buttonStyles}
        disabled
      >
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Connecting...
      </button>
    );
  }

  // Connected state
  if (connected && publicKey) {
    return (
      <div className="flex items-center space-x-2">
        {/* Wallet info display */}
        <div className="flex flex-col items-end text-sm">
          {showAddress && (
            <span className="text-gray-700 font-mono">
              {truncateAddress(publicKey.toString())}
            </span>
          )}
          {showBalance && (
            <span className="text-gray-500">
              {balance.toFixed(4)} SOL
            </span>
          )}
        </div>
        
        {/* Disconnect button */}
        <button
          onClick={handleClick}
          className={`${baseStyles} ${sizeStyles[size]} bg-red-600 hover:bg-red-700 text-white focus:ring-red-500`}
        >
          Disconnect
        </button>
      </div>
    );
  }

  // Disconnected state
  return (
    <div className="flex flex-col items-center space-y-2">
      <button
        onClick={handleClick}
        className={buttonStyles}
        disabled={isConnecting}
      >
        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-2 0V5H5v10h10v-1a1 1 0 112 0v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm7.707 3.293a1 1 0 010 1.414L9.414 10l1.293 1.293a1 1 0 01-1.414 1.414l-2-2a1 1 0 010-1.414l2-2a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Connect Wallet
      </button>
      
      {/* Error display */}
      {error && (
        <div className="text-red-600 text-sm text-center max-w-xs">
          {error.message}
        </div>
      )}
    </div>
  );
}