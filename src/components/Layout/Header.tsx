'use client';

import React from 'react';
import Link from 'next/link';
import { WalletButton } from '../WalletButton';
import { WalletStatus } from '../WalletConnection';
import { config } from '@/lib/config';

interface HeaderProps {
  currentView: 'collection' | 'packs' | 'gifting' | 'home';
  isMobileMenuOpen: boolean;
  onMobileMenuToggle: () => void;
}

export function Header({ currentView, isMobileMenuOpen, onMobileMenuToggle }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3">
              <div className="text-2xl">🎯</div>
              <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
                {config.app.name}
              </h1>
              <h1 className="text-lg font-bold text-gray-900 sm:hidden">
                Stickers
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link 
              href="/"
              className={`text-sm font-medium transition-colors ${
                currentView === 'home' 
                  ? 'text-blue-600 border-b-2 border-blue-600 pb-1' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Home
            </Link>
            <Link 
              href="/collection"
              className={`text-sm font-medium transition-colors ${
                currentView === 'collection' 
                  ? 'text-blue-600 border-b-2 border-blue-600 pb-1' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Collection
            </Link>
            <Link 
              href="/packs"
              className={`text-sm font-medium transition-colors ${
                currentView === 'packs' 
                  ? 'text-blue-600 border-b-2 border-blue-600 pb-1' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Packs
            </Link>
            <Link 
              href="/gifting"
              className={`text-sm font-medium transition-colors ${
                currentView === 'gifting' 
                  ? 'text-blue-600 border-b-2 border-blue-600 pb-1' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Gifting
            </Link>
          </nav>

          {/* Wallet Section */}
          <div className="flex items-center space-x-4">
            {/* Wallet Status - Hidden on mobile */}
            <div className="hidden md:block">
              <WalletStatus />
            </div>
            
            {/* Wallet Button */}
            <WalletButton variant="primary" size="sm" />

            {/* Mobile Menu Button */}
            <button
              onClick={onMobileMenuToggle}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle mobile menu"
            >
              <svg 
                className={`h-6 w-6 transition-transform ${isMobileMenuOpen ? 'rotate-90' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}