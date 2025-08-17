'use client';

import React from 'react';
import { AppLayout } from '@/components/Layout/AppLayout';

export default function GiftingPage() {
  return (
    <AppLayout currentView="gifting">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gift Stickers</h1>
          <p className="text-gray-600">
            Share your stickers with friends using Solana Pay
          </p>
        </div>

        {/* Gifting Options */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Send Gift */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">🎁</div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Send a Gift</h2>
              <p className="text-gray-600 text-sm">
                Select a sticker from your collection to gift to a friend
              </p>
            </div>

            <div className="space-y-4">
              <button className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Choose Sticker to Gift
              </button>
              
              <div className="text-center text-sm text-gray-500">
                You need stickers in your collection to send gifts
              </div>
            </div>
          </div>

          {/* Receive Gift */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">📱</div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Receive a Gift</h2>
              <p className="text-gray-600 text-sm">
                Scan a QR code or click a gift link to receive a sticker
              </p>
            </div>

            <div className="space-y-4">
              <button className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Scan QR Code
              </button>
              
              <div className="text-center text-sm text-gray-500">
                Or paste a gift link below
              </div>
              
              <input
                type="text"
                placeholder="Paste gift link here..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              <button className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                Redeem Gift
              </button>
            </div>
          </div>
        </div>

        {/* How Gifting Works */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">How Gifting Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-2">1️⃣</div>
              <h3 className="font-medium text-gray-900 mb-1">Select Sticker</h3>
              <p className="text-sm text-gray-600">Choose a sticker from your collection to gift</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-2">2️⃣</div>
              <h3 className="font-medium text-gray-900 mb-1">Generate QR Code</h3>
              <p className="text-sm text-gray-600">Create a Solana Pay QR code for the transfer</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-2">3️⃣</div>
              <h3 className="font-medium text-gray-900 mb-1">Friend Receives</h3>
              <p className="text-sm text-gray-600">They scan the code and the sticker transfers instantly</p>
            </div>
          </div>
        </div>

        {/* Recent Gifts */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Gifts</h2>
          <div className="text-center py-8">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-600">No recent gift activity</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}