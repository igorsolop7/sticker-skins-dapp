import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { PublicKey } from '@solana/web3.js';
import { WalletState, WalletError, WalletEvent } from '@/types';
import { STORAGE_KEYS } from '@/utils/constants';

interface WalletStoreState extends WalletState {
  // Additional state
  isConnecting: boolean;
  error: WalletError | null;
  lastConnectedWallet: string | null;
  
  // Actions
  setConnected: (connected: boolean) => void;
  setPublicKey: (publicKey: PublicKey | null) => void;
  setBalance: (balance: number) => void;
  setConnecting: (isConnecting: boolean) => void;
  setError: (error: WalletError | null) => void;
  setLastConnectedWallet: (walletName: string | null) => void;
  clearError: () => void;
  reset: () => void;
  
  // Event handlers
  onWalletEvent: (event: WalletEvent) => void;
}

const initialState: Pick<WalletStoreState, 'connected' | 'publicKey' | 'balance' | 'isConnecting' | 'error' | 'lastConnectedWallet'> = {
  connected: false,
  publicKey: null,
  balance: 0,
  isConnecting: false,
  error: null,
  lastConnectedWallet: null,
};

// Load persisted wallet preference
function loadWalletPreference(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    return localStorage.getItem(STORAGE_KEYS.WALLET_PREFERENCE);
  } catch (error) {
    console.warn('Failed to load wallet preference:', error);
    return null;
  }
}

// Save wallet preference
function saveWalletPreference(walletName: string | null): void {
  if (typeof window === 'undefined') return;
  
  try {
    if (walletName) {
      localStorage.setItem(STORAGE_KEYS.WALLET_PREFERENCE, walletName);
    } else {
      localStorage.removeItem(STORAGE_KEYS.WALLET_PREFERENCE);
    }
  } catch (error) {
    console.warn('Failed to save wallet preference:', error);
  }
}

export const useWalletStore = create<WalletStoreState>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    lastConnectedWallet: loadWalletPreference(),

    setConnected: (connected: boolean) => {
      set({ connected });
      
      // Clear error when successfully connected
      if (connected) {
        set({ error: null });
      }
      
      // Emit wallet event
      get().onWalletEvent({
        type: connected ? 'WALLET_CONNECTED' : 'WALLET_DISCONNECTED',
        payload: { publicKey: get().publicKey || undefined },
        timestamp: new Date(),
      });
    },

    setPublicKey: (publicKey: PublicKey | null) => {
      set({ publicKey });
    },

    setBalance: (balance: number) => {
      const currentBalance = get().balance;
      set({ balance });
      
      // Emit balance update event if changed
      if (balance !== currentBalance) {
        get().onWalletEvent({
          type: 'BALANCE_UPDATED',
          payload: { balance, publicKey: get().publicKey || undefined },
          timestamp: new Date(),
        });
      }
    },

    setConnecting: (isConnecting: boolean) => {
      set({ isConnecting });
    },

    setError: (error: WalletError | null) => {
      set({ error });
    },

    setLastConnectedWallet: (walletName: string | null) => {
      set({ lastConnectedWallet: walletName });
      saveWalletPreference(walletName);
    },

    clearError: () => {
      set({ error: null });
    },

    reset: () => {
      set({
        ...initialState,
        lastConnectedWallet: get().lastConnectedWallet, // Preserve wallet preference
      });
    },

    onWalletEvent: (event: WalletEvent) => {
      // Log wallet events in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Wallet Event:', event);
      }
      
      // Handle specific events
      switch (event.type) {
        case 'WALLET_CONNECTED':
          // Could trigger additional actions like fetching NFTs
          break;
        case 'WALLET_DISCONNECTED':
          // Clean up any wallet-specific data
          break;
        case 'BALANCE_UPDATED':
          // Could trigger UI updates or notifications
          break;
      }
    },
  }))
);

// Selectors for common state combinations
export const useWalletConnection = () => useWalletStore((state) => ({
  connected: state.connected,
  publicKey: state.publicKey,
  isConnecting: state.isConnecting,
}));

export const useWalletBalance = () => useWalletStore((state) => ({
  balance: state.balance,
  connected: state.connected,
}));

export const useWalletError = () => useWalletStore((state) => ({
  error: state.error,
  clearError: state.clearError,
}));

// Subscribe to wallet state changes
export function subscribeToWalletChanges(
  callback: (state: WalletStoreState) => void
) {
  return useWalletStore.subscribe(callback);
}

// Get wallet state outside of React components
export function getWalletState(): WalletStoreState {
  return useWalletStore.getState();
}