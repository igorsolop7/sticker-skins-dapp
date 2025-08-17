import { PublicKey } from '@solana/web3.js';

// Mock wallet adapter
export class MockWalletAdapter {
  name = 'Mock Wallet' as const;
  url = 'https://mock-wallet.com';
  icon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjNTEyREE4Ii8+Cjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TW9jazwvdGV4dD4KPC9zdmc+';
  supportedTransactionVersions = null;
  
  private _connecting = false;
  private _connected = false;
  private _publicKey: PublicKey | null = null;

  get connecting() {
    return this._connecting;
  }

  get connected() {
    return this._connected;
  }

  get publicKey() {
    return this._publicKey;
  }

  async connect(): Promise<void> {
    this._connecting = true;
    
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    this._connected = true;
    this._connecting = false;
    this._publicKey = new PublicKey('11111111111111111111111111111112');
    
    this.emit('connect', this._publicKey);
  }

  async disconnect(): Promise<void> {
    this._connected = false;
    this._publicKey = null;
    this.emit('disconnect');
  }

  // Mock event emitter methods
  private listeners: { [event: string]: ((...args: unknown[]) => void)[] } = {};

  on(event: string, listener: (...args: unknown[]) => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(listener);
  }

  off(event: string, listener: (...args: unknown[]) => void) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== listener);
    }
  }

  emit(event: string, ...args: unknown[]) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(listener => listener(...args));
    }
  }
}

// Mock connection
export const mockConnection = {
  getBalance: vi.fn().mockResolvedValue(1000000000), // 1 SOL in lamports
  getLatestBlockhash: vi.fn().mockResolvedValue({
    blockhash: 'mock-blockhash',
    lastValidBlockHeight: 123456789,
  }),
  sendTransaction: vi.fn().mockResolvedValue('mock-signature'),
  confirmTransaction: vi.fn().mockResolvedValue({ value: { err: null } }),
};

// Mock wallet context values
export const mockWalletContextValue = {
  wallet: { adapter: new MockWalletAdapter() },
  publicKey: new PublicKey('11111111111111111111111111111112'),
  connected: true,
  connecting: false,
  disconnecting: false,
  select: vi.fn(),
  connect: vi.fn(),
  disconnect: vi.fn(),
  sendTransaction: vi.fn(),
  signTransaction: vi.fn(),
  signAllTransactions: vi.fn(),
  signMessage: vi.fn(),
  signIn: vi.fn(),
};

export const mockConnectionContextValue = {
  connection: mockConnection,
};

// Test utilities
export function createMockPublicKey(seed?: string): PublicKey {
  if (seed) {
    // Create deterministic key for testing
    const bytes = new Uint8Array(32);
    for (let i = 0; i < seed.length && i < 32; i++) {
      bytes[i] = seed.charCodeAt(i);
    }
    return new PublicKey(bytes);
  }
  return new PublicKey('11111111111111111111111111111112');
}

export function mockLocalStorage() {
  const store: { [key: string]: string } = {};
  
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
  };
}