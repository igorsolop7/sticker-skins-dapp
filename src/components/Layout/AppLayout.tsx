'use client';

import React, { useState } from 'react';
import { Header } from './Header';
import { Navigation } from './Navigation';
import { LoadingSpinner } from '../UI/LoadingSpinner';
import { ErrorBoundary } from '../UI/ErrorBoundary';

interface AppLayoutProps {
  children: React.ReactNode;
  currentView?: 'collection' | 'packs' | 'gifting' | 'home';
  isLoading?: boolean;
}

export function AppLayout({ children, currentView = 'home', isLoading = false }: AppLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        currentView={currentView}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />
      
      <Navigation 
        currentView={currentView}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <ErrorBoundary>
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            children
          )}
        </ErrorBoundary>
      </main>

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Bottom padding for mobile navigation */}
      <div className="h-16 lg:hidden" />
    </div>
  );
}