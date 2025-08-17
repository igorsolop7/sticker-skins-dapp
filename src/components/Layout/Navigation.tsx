'use client';

import React from 'react';
import Link from 'next/link';
import { WalletStatus } from '../WalletConnection';

interface NavigationProps {
  currentView: 'collection' | 'packs' | 'gifting' | 'home';
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

export function Navigation({ currentView, isMobileMenuOpen, onMobileMenuClose }: NavigationProps) {
  const navigationItems = [
    { href: '/', label: 'Home', icon: '🏠', view: 'home' as const },
    { href: '/collection', label: 'Collection', icon: '🗂️', view: 'collection' as const },
    { href: '/packs', label: 'Packs', icon: '📦', view: 'packs' as const },
    { href: '/gifting', label: 'Gifting', icon: '🎁', view: 'gifting' as const },
  ];

  return (
    <>
      {/* Mobile Navigation Menu */}
      <nav 
        className={`lg:hidden fixed top-16 left-0 right-0 bg-white border-b shadow-lg z-50 transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="px-4 py-4 space-y-2">
          {/* Mobile Wallet Status */}
          <div className="pb-4 border-b border-gray-200">
            <WalletStatus />
          </div>

          {/* Mobile Navigation Items */}
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileMenuClose}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === item.view
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
              {currentView === item.view && (
                <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Desktop Bottom Navigation (Mobile-style for better UX) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40">
        <div className="grid grid-cols-4 h-16">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                currentView === item.view
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-xs font-medium">{item.label}</span>
              {currentView === item.view && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-blue-600 rounded-t-full"></div>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}