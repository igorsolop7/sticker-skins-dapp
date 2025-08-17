'use client';

import React from 'react';
import { AppLayout } from '@/components/Layout/AppLayout';

export default function CollectionPage() {
  return (
    <AppLayout currentView="collection">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Collection</h1>
          <p className="text-gray-600">
            View and manage your sticker collection
          </p>
        </div>

        {/* Collection Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">0</div>
            <div className="text-sm text-gray-600">Total Stickers</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">0%</div>
            <div className="text-sm text-gray-600">Collection Complete</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">0</div>
            <div className="text-sm text-gray-600">Rare Stickers</div>
          </div>
        </div>

        {/* Collection Grid Placeholder */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Sticker Collection</h2>
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🗂️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No stickers yet
            </h3>
            <p className="text-gray-600 mb-6">
              Open some packs to start building your collection!
            </p>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Open Packs
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}