import { PublicKey } from '@solana/web3.js';

// Core sticker and NFT types
export interface StickerNFT {
  mint: PublicKey;
  name: string;
  description: string;
  image: string;
  attributes: StickerAttribute[];
  rarity: 'common' | 'rare' | 'legendary';
  collectionId: string;
  createdAt: Date;
  merkleTree: PublicKey;
  leafIndex: number;
}

export interface StickerAttribute {
  trait_type: string;
  value: string | number;
}

// Pack configuration types
export interface PackConfig {
  id: string;
  name: string;
  description: string;
  stickerPool: StickerTemplate[];
  rarityWeights: RarityWeight[];
  price: number; // in SOL
  maxSupply?: number;
}

export interface StickerTemplate {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  rarity: 'common' | 'rare' | 'legendary';
  attributes: StickerAttribute[];
}

export interface RarityWeight {
  rarity: 'common' | 'rare' | 'legendary';
  weight: number; // probability weight
}

// Collection types
export interface Collection {
  id: string;
  name: string;
  description: string;
  totalStickers: number;
  ownedStickers: StickerNFT[];
  completionPercentage: number;
  lastUpdated: Date;
}

export interface EmptySlot {
  index: number;
  expectedSticker?: StickerTemplate;
}

// Wallet and state types
export interface WalletState {
  connected: boolean;
  publicKey: PublicKey | null;
  balance: number;
}

export interface UIState {
  currentView: 'collection' | 'packs' | 'gifting';
  selectedSticker: StickerNFT | null;
  isLoading: boolean;
  notifications: Notification[];
}

export interface AppState {
  wallet: WalletState;
  collection: Collection;
  packs: PackConfig[];
  ui: UIState;
}

// Gifting types
export interface GiftState {
  paymentUrl: string;
  qrCode: string;
  expirationTime: Date;
}

// Component prop types
export interface WalletConnectionProps {
  onConnect: (publicKey: PublicKey) => void;
  onDisconnect: () => void;
}

export interface PackOpeningProps {
  onPackOpened: (sticker: StickerNFT) => void;
  packType: PackConfig;
  isLoading: boolean;
}

export interface PackOpeningState {
  isAnimating: boolean;
  revealedSticker: StickerNFT | null;
  packCount: number;
}

export interface CollectionGridProps {
  stickers: StickerNFT[];
  emptySlots: EmptySlot[];
  onStickerSelect: (sticker: StickerNFT) => void;
}

export interface StickerSlotProps {
  sticker?: StickerNFT;
  isEmpty: boolean;
  index: number;
}

export interface GiftingModalProps {
  sticker: StickerNFT;
  onGiftCreated: (paymentLink: string) => void;
  onClose: () => void;
}

// Utility types
export type PackType = 'starter' | 'premium' | 'legendary';
export type ViewType = 'collection' | 'packs' | 'gifting';
export type RarityType = 'common' | 'rare' | 'legendary';

// Error types
export interface AppError {
  message: string;
  code?: string;
  details?: unknown;
}

export interface BlockchainError extends AppError {
  transactionSignature?: string;
  programError?: string;
  retryable: boolean;
}

export interface WalletError extends AppError {
  walletType?: string;
  connectionIssue: boolean;
}

export interface NetworkError extends AppError {
  endpoint?: string;
  statusCode?: number;
  retryAfter?: number;
}

export interface ValidationError extends AppError {
  field?: string;
  expectedType?: string;
  receivedValue?: unknown;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  timestamp: Date;
  autoClose?: boolean;
}

// Utility interfaces
export interface RetryableOperation<T> {
  execute(): Promise<T>;
  retry(maxAttempts: number): Promise<T>;
  onError(handler: (error: Error) => void): void;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  expiresAt: Date;
}

export interface LoadingState {
  isLoading: boolean;
  progress?: number;
  message?: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface FilterState {
  rarity?: RarityType[];
  owned?: boolean;
  searchTerm?: string;
}

export interface SortState {
  field: 'name' | 'rarity' | 'createdAt' | 'index';
  direction: 'asc' | 'desc';
}

// Transaction and blockchain operation types
export interface TransactionState {
  signature?: string;
  status: 'pending' | 'confirmed' | 'failed' | 'cancelled';
  error?: BlockchainError;
  timestamp: Date;
}

export interface MintOperation {
  packConfig: PackConfig;
  targetWallet: PublicKey;
  merkleTree: PublicKey;
  expectedRarity?: RarityType;
}

export interface TransferOperation {
  sticker: StickerNFT;
  fromWallet: PublicKey;
  toWallet: PublicKey;
  giftId?: string;
}

// Storage and caching types
export interface StorageManager<T> {
  get(key: string): T | null;
  set(key: string, value: T, expirationMs?: number): void;
  remove(key: string): void;
  clear(): void;
  has(key: string): boolean;
}

export interface MetadataCache {
  stickers: Map<string, CacheEntry<StickerNFT>>;
  images: Map<string, CacheEntry<string>>;
  collections: Map<string, CacheEntry<Collection>>;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: AppError;
  timestamp: Date;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationState;
}

// Event types for state management
export interface StateEvent {
  type: string;
  payload?: unknown;
  timestamp: Date;
}

export interface WalletEvent extends StateEvent {
  type: 'WALLET_CONNECTED' | 'WALLET_DISCONNECTED' | 'BALANCE_UPDATED';
  payload: {
    publicKey?: PublicKey;
    balance?: number;
  };
}

export interface CollectionEvent extends StateEvent {
  type: 'STICKER_ADDED' | 'STICKER_REMOVED' | 'COLLECTION_UPDATED';
  payload: {
    sticker?: StickerNFT;
    collection?: Collection;
  };
}

export interface UIEvent extends StateEvent {
  type: 'VIEW_CHANGED' | 'LOADING_STARTED' | 'LOADING_FINISHED' | 'NOTIFICATION_ADDED';
  payload: {
    view?: ViewType;
    notification?: Notification;
    loadingState?: LoadingState;
  };
}