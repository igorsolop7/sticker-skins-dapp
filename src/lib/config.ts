import { SOLANA_NETWORKS, RPC_ENDPOINTS } from '@/utils/constants';

// Environment configuration
export const config = {
  // Solana network settings
  solana: {
    network: (process.env.NEXT_PUBLIC_SOLANA_NETWORK as keyof typeof SOLANA_NETWORKS) || 'devnet',
    rpcUrl: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || RPC_ENDPOINTS.DEVNET,
    commitment: 'confirmed' as const,
  },

  // Metaplex settings
  metaplex: {
    merkleTreeAddress: process.env.NEXT_PUBLIC_MERKLE_TREE_ADDRESS,
    collectionMint: process.env.NEXT_PUBLIC_COLLECTION_MINT,
  },

  // Irys/Arweave settings
  irys: {
    node: process.env.NEXT_PUBLIC_IRYS_NODE || 'https://devnet.irys.xyz',
    token: process.env.NEXT_PUBLIC_IRYS_TOKEN || 'solana',
  },

  // Application settings
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Sticker Skins',
    description: process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Collect, trade, and gift digital stickers on Solana',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // Feature flags
  features: {
    enableGifting: process.env.NEXT_PUBLIC_ENABLE_GIFTING === 'true',
    enablePackOpening: process.env.NEXT_PUBLIC_ENABLE_PACK_OPENING === 'true',
    enableCollectionView: process.env.NEXT_PUBLIC_ENABLE_COLLECTION_VIEW === 'true',
  },

  // Development settings
  dev: {
    enableDevTools: process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true',
    mockWallet: process.env.NEXT_PUBLIC_MOCK_WALLET === 'true',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development',
  },
} as const;

// Validate required environment variables
export function validateConfig() {
  const requiredVars = [
    'NEXT_PUBLIC_SOLANA_NETWORK',
    'NEXT_PUBLIC_SOLANA_RPC_URL',
  ];

  const missing = requiredVars.filter(
    (varName) => !process.env[varName]
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  // Validate network
  const validNetworks = Object.values(SOLANA_NETWORKS) as string[];
  if (!validNetworks.includes(config.solana.network)) {
    throw new Error(
      `Invalid SOLANA_NETWORK: ${config.solana.network}. Must be one of: ${Object.values(SOLANA_NETWORKS).join(', ')}`
    );
  }
}

// Get RPC URL based on network
export function getRpcUrl(network?: string): string {
  const targetNetwork = network || config.solana.network;
  
  switch (targetNetwork) {
    case SOLANA_NETWORKS.MAINNET:
      return RPC_ENDPOINTS.MAINNET;
    case SOLANA_NETWORKS.DEVNET:
      return RPC_ENDPOINTS.DEVNET;
    case SOLANA_NETWORKS.TESTNET:
      return RPC_ENDPOINTS.TESTNET;
    case SOLANA_NETWORKS.LOCALNET:
      return RPC_ENDPOINTS.LOCALNET;
    default:
      return config.solana.rpcUrl;
  }
}

// Export individual config sections for convenience
export const { solana, metaplex, irys, app, features, dev } = config;