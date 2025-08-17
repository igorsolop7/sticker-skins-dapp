'use client';

import React from 'react';
import { AppLayout } from '@/components/Layout/AppLayout';

export default function PacksPage() {
  return (
    <AppLayout currentView="packs">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sticker Packs</h1>
          <p className="text-gray-600">
            Open packs to discover new stickers for your collection
          </p>
        </div>

        {/* Pack Types */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Standard Pack */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white text-center">
              <div className="text-4xl mb-2">📦</div>
              <h3 className="text-xl font-bold">Standard Pack</h3>
              <p className="text-blue-100 text-sm">1 random sticker</p>
            </div>
            <div className="p-6">
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-gray-900">0.01 SOL</div>
                <div className="text-sm text-gray-600">Per pack</div>
              </div>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Open Pack
              </button>
            </div>
          </div>

          {/* Premium Pack */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-white text-center">
              <div className="text-4xl mb-2">🎁</div>
              <h3 className="text-xl font-bold">Premium Pack</h3>
              <p className="text-purple-100 text-sm">3 random stickers</p>
            </div>
            <div className="p-6">
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-gray-900">0.025 SOL</div>
                <div className="text-sm text-gray-600">Per pack</div>
              </div>
              <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                Open Pack
              </button>
            </div>
          </div>

          {/* Legendary Pack */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden md:col-span-2 lg:col-span-1">
            <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-6 text-white text-center">
              <div className="text-4xl mb-2">⭐</div>
              <h3 className="text-xl font-bold">Legendary Pack</h3>
              <p className="text-yellow-100 text-sm">Guaranteed rare sticker</p>
            </div>
            <div className="p-6">
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-gray-900">0.05 SOL</div>
                <div className="text-sm text-gray-600">Per pack</div>
              </div>
              <button className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                Open Pack
              </button>
            </div>
          </div>
        </div>

        {/* Pack Opening Instructions */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">How to Open Packs</h2>
          <div className="space-y-2 text-blue-800">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-sm">Connect your Solana wallet</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-sm">Choose a pack type and click "Open Pack"</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-sm">Watch the animation as your sticker is revealed</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-sm">New stickers are automatically added to your collection</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}