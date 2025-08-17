import { RarityWeight, RarityType } from '@/types';

// Solana network configurations
export const SOLANA_NETWORKS = {
  MAINNET: 'mainnet-beta',
  DEVNET: 'devnet',
  TESTNET: 'testnet',
  LOCALNET: 'localnet',
} as const;

// RPC endpoints
export const RPC_ENDPOINTS = {
  MAINNET: 'https://api.mainnet-beta.solana.com',
  DEVNET: 'https://api.devnet.solana.com',
  TESTNET: 'https://api.testnet.solana.com',
  LOCALNET: 'http://localhost:8899',
} as const;

// Rarity configurations
export const RARITY_LEVELS: RarityType[] = ['common', 'rare', 'legendary'];

export const DEFAULT_RARITY_WEIGHTS: RarityWeight[] = [
  { rarity: 'common', weight: 70 },
  { rarity: 'rare', weight: 25 },
  { rarity: 'legendary', weight: 5 },
];

// Pack configurations
export const PACK_TYPES = {
  STARTER: 'starter',
  PREMIUM: 'premium',
  LEGENDARY: 'legendary',
} as const;

export const PACK_PRICES = {
  [PACK_TYPES.STARTER]: 0.01, // SOL
  [PACK_TYPES.PREMIUM]: 0.05, // SOL
  [PACK_TYPES.LEGENDARY]: 0.1, // SOL
} as const;

// Collection settings
export const COLLECTION_SETTINGS = {
  GRID_COLUMNS: {
    MOBILE: 3,
    TABLET: 4,
    DESKTOP: 6,
  },
  STICKERS_PER_PACK: 1,
  MAX_COLLECTION_SIZE: 50,
} as const;

// Animation settings
export const ANIMATION_DURATIONS = {
  PACK_OPENING: 2000, // ms
  STICKER_REVEAL: 1000, // ms
  COLLECTION_UPDATE: 500, // ms
  NOTIFICATION: 3000, // ms
} as const;

// Storage keys
export const STORAGE_KEYS = {
  COLLECTION_CACHE: 'sticker-skins-collection',
  WALLET_PREFERENCE: 'sticker-skins-wallet',
  UI_PREFERENCES: 'sticker-skins-ui',
  METADATA_CACHE: 'sticker-skins-metadata',
} as const;

// Error messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet to continue',
  INSUFFICIENT_FUNDS: 'Insufficient SOL balance for this transaction',
  TRANSACTION_FAILED: 'Transaction failed. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_STICKER: 'Invalid sticker data',
  PACK_OPENING_FAILED: 'Failed to open pack. Please try again.',
  GIFT_CREATION_FAILED: 'Failed to create gift link. Please try again.',
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  PACK_OPENED: 'Pack opened successfully!',
  STICKER_RECEIVED: 'New sticker added to your collection!',
  GIFT_CREATED: 'Gift link created successfully!',
  GIFT_SENT: 'Gift sent successfully!',
  COLLECTION_UPDATED: 'Collection updated!',
} as const;

// Wallet adapter settings
export const WALLET_ADAPTER_CONFIG = {
  AUTO_CONNECT: true,
  COMMITMENT: 'confirmed' as const,
  ENDPOINT_TIMEOUT: 30000, // ms
};

// Metaplex settings
export const METAPLEX_CONFIG = {
  MERKLE_TREE_DEPTH: 14,
  MERKLE_TREE_BUFFER_SIZE: 64,
  CANOPY_DEPTH: 10,
};

// Gift link settings
export const GIFT_SETTINGS = {
  EXPIRATION_HOURS: 24,
  QR_CODE_SIZE: 256,
  MAX_GIFT_ATTEMPTS: 3,
};

// Mobile settings
export const MOBILE_SETTINGS = {
  TOUCH_DELAY: 100, // ms
  SWIPE_THRESHOLD: 50, // px
  VIEWPORT_BREAKPOINTS: {
    MOBILE: 768,
    TABLET: 1024,
    DESKTOP: 1280,
  },
};

// Development settings
export const DEV_SETTINGS = {
  ENABLE_LOGGING: process.env.NODE_ENV === 'development',
  MOCK_DATA: process.env.NODE_ENV === 'development',
  SKIP_WALLET_CHECKS: false,
};

// Rarity display configurations
export const RARITY_CONFIG = {
  common: {
    color: '#9CA3AF', // gray-400
    bgColor: '#F3F4F6', // gray-100
    label: 'Common',
    emoji: '⚪',
  },
  rare: {
    color: '#3B82F6', // blue-500
    bgColor: '#DBEAFE', // blue-100
    label: 'Rare',
    emoji: '🔵',
  },
  legendary: {
    color: '#F59E0B', // amber-500
    bgColor: '#FEF3C7', // amber-100
    label: 'Legendary',
    emoji: '🟡',
  },
} as const;

// Pack type configurations
export const PACK_CONFIG = {
  [PACK_TYPES.STARTER]: {
    name: 'Starter Pack',
    description: 'Perfect for beginners',
    color: '#10B981', // emerald-500
    rarityWeights: [
      { rarity: 'common' as const, weight: 80 },
      { rarity: 'rare' as const, weight: 18 },
      { rarity: 'legendary' as const, weight: 2 },
    ],
  },
  [PACK_TYPES.PREMIUM]: {
    name: 'Premium Pack',
    description: 'Better chances for rare stickers',
    color: '#8B5CF6', // violet-500
    rarityWeights: [
      { rarity: 'common' as const, weight: 60 },
      { rarity: 'rare' as const, weight: 30 },
      { rarity: 'legendary' as const, weight: 10 },
    ],
  },
  [PACK_TYPES.LEGENDARY]: {
    name: 'Legendary Pack',
    description: 'Guaranteed rare or legendary',
    color: '#F59E0B', // amber-500
    rarityWeights: [
      { rarity: 'common' as const, weight: 0 },
      { rarity: 'rare' as const, weight: 70 },
      { rarity: 'legendary' as const, weight: 30 },
    ],
  },
} as const;

// Cache expiration times (in milliseconds)
export const CACHE_EXPIRATION = {
  STICKER_METADATA: 24 * 60 * 60 * 1000, // 24 hours
  COLLECTION_DATA: 5 * 60 * 1000, // 5 minutes
  WALLET_BALANCE: 30 * 1000, // 30 seconds
  PACK_CONFIG: 60 * 60 * 1000, // 1 hour
  IMAGE_CACHE: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;

// Retry configurations
export const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  INITIAL_DELAY: 1000, // ms
  BACKOFF_MULTIPLIER: 2,
  MAX_DELAY: 10000, // ms
} as const;