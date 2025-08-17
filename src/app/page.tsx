'use client';

import Link from 'next/link';
import { AppLayout } from '@/components/Layout/AppLayout';
import { WalletConnection, WalletInfo } from "@/components/WalletConnection";
import { DetailedWalletBalance } from "@/components/WalletBalance";
import { config } from "@/lib/config";

export default function Home() {
  const handleConnect = (publicKey: import('@solana/web3.js').PublicKey) => {
    console.log('Wallet connected:', publicKey.toString());
  };

  const handleDisconnect = () => {
    console.log('Wallet disconnected');
  };

  return (
    <AppLayout currentView="home">
      <div className="space-y-8 pb-20 lg:pb-8">
        {/* Hero Section */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to {config.app.name}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Collect, trade, and gift digital stickers as compressed NFTs on Solana. 
            Connect your wallet to get started!
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Features Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Features</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-700">Compressed NFTs for low fees</span>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-700">Solana Pay for easy gifting</span>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-gray-700">Mobile-first experience</span>
              </div>
            </div>
          </div>

          {/* Wallet Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Wallet</h2>
            
            <WalletConnection
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              showBalance={true}
              showAddress={true}
            />
            
            <WalletInfo />
            
            <DetailedWalletBalance />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/packs" className="group">
            <div className="bg-white rounded-lg shadow p-6 text-center hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📦</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Open Packs</h3>
              <p className="text-gray-600 text-sm">
                Open digital sticker packs to discover rare and legendary stickers
              </p>
            </div>
          </Link>
          
          <Link href="/collection" className="group">
            <div className="bg-white rounded-lg shadow p-6 text-center hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">🗂️</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">My Collection</h3>
              <p className="text-gray-600 text-sm">
                Build your collection and track your progress towards completion
              </p>
            </div>
          </Link>
          
          <Link href="/gifting" className="group">
            <div className="bg-white rounded-lg shadow p-6 text-center hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">🎁</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Gift Stickers</h3>
              <p className="text-gray-600 text-sm">
                Share stickers with friends using Solana Pay QR codes
              </p>
            </div>
          </Link>
        </div>

        {/* Network Info */}
        <div className="bg-blue-50 rounded-lg p-6 text-center">
          <p className="text-blue-800 font-medium">
            Built on Solana • Network: {config.solana.network}
          </p>
          <div className="flex justify-center space-x-4 mt-2 text-sm text-blue-600">
            <span>Powered by Metaplex</span>
            <span>•</span>
            <span>Compressed NFTs</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
