'use client';

import React, { useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { formatBalance, formatBalanceWithSymbol } from '@/utils';

interface WalletBalanceProps {
  className?: string;
  showSymbol?: boolean;
  showRefresh?: boolean;
  decimals?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card' | 'inline';
}

export function WalletBalance({ 
  className = '',
  showSymbol = true,
  showRefresh = true,
  decimals = 4,
  size = 'md',
  variant = 'default'
}: WalletBalanceProps) {
  const { connected, balance, refreshBalance, isConnecting } = useWallet();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing || isConnecting) return;
    
    setIsRefreshing(true);
    try {
      await refreshBalance();
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!connected) {
    return null;
  }

  // Size styles
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  // Variant styles
  const variantStyles = {
    default: 'flex items-center space-x-2',
    card: 'bg-white rounded-lg border p-4',
    inline: 'inline-flex items-center space-x-1',
  };

  const containerClass = `${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  const balanceText = showSymbol 
    ? formatBalanceWithSymbol(balance, 'SOL', decimals)
    : formatBalance(balance, decimals);

  if (variant === 'card') {
    return (
      <div className={containerClass}>
        <div className="flex items-center justify-between w-full">
          <div>
            <p className="text-sm font-medium text-gray-500">Balance</p>
            <p className="text-2xl font-bold text-gray-900">{balanceText}</p>
          </div>
          
          {showRefresh && (
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isConnecting}
              className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh balance"
            >
              <svg 
                className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <span className="font-semibold">{balanceText}</span>
      
      {showRefresh && (
        <button
          onClick={handleRefresh}
          disabled={isRefreshing || isConnecting}
          className="text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Refresh balance"
        >
          <svg 
            className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
            />
          </svg>
        </button>
      )}
    </div>
  );
}

// Compact balance display for headers/navbars
export function CompactWalletBalance() {
  return (
    <WalletBalance 
      variant="inline" 
      size="sm" 
      showRefresh={false}
      decimals={2}
    />
  );
}

// Detailed balance card for wallet info sections
export function DetailedWalletBalance() {
  return (
    <WalletBalance 
      variant="card" 
      size="lg" 
      showRefresh={true}
      decimals={6}
    />
  );
}