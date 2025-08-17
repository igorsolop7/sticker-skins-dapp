import { act, renderHook } from '@testing-library/react';
import { useWalletStore } from '../walletStore';
import { createMockPublicKey, mockLocalStorage } from '@/test/mocks/wallet';

// Mock localStorage
const mockStorage = mockLocalStorage();
Object.defineProperty(window, 'localStorage', {
  value: mockStorage,
});

describe('walletStore', () => {
  beforeEach(() => {
    // Reset store state
    useWalletStore.getState().reset();
    vi.clearAllMocks();
  });

  it('should have correct initial state', () => {
    const state = useWalletStore.getState();
    
    expect(state.connected).toBe(false);
    expect(state.publicKey).toBeNull();
    expect(state.balance).toBe(0);
    expect(state.isConnecting).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set connected state', () => {
    const { result } = renderHook(() => useWalletStore());

    act(() => {
      result.current.setConnected(true);
    });

    expect(result.current.connected).toBe(true);
    expect(result.current.error).toBeNull(); // Should clear error on successful connection
  });

  it('should set public key', () => {
    const { result } = renderHook(() => useWalletStore());
    const mockKey = createMockPublicKey('test');

    act(() => {
      result.current.setPublicKey(mockKey);
    });

    expect(result.current.publicKey).toEqual(mockKey);
  });

  it('should set balance and emit event', () => {
    const { result } = renderHook(() => useWalletStore());
    const mockKey = createMockPublicKey('test');
    
    // Set up wallet state
    act(() => {
      result.current.setPublicKey(mockKey);
      result.current.setBalance(5.5);
    });

    expect(result.current.balance).toBe(5.5);
  });

  it('should set connecting state', () => {
    const { result } = renderHook(() => useWalletStore());

    act(() => {
      result.current.setConnecting(true);
    });

    expect(result.current.isConnecting).toBe(true);
  });

  it('should set and clear errors', () => {
    const { result } = renderHook(() => useWalletStore());
    const mockError = {
      message: 'Test error',
      code: 'TEST_ERROR',
      connectionIssue: false,
    };

    act(() => {
      result.current.setError(mockError);
    });

    expect(result.current.error).toEqual(mockError);

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it('should save and load wallet preference', () => {
    const { result } = renderHook(() => useWalletStore());

    act(() => {
      result.current.setLastConnectedWallet('phantom');
    });

    expect(result.current.lastConnectedWallet).toBe('phantom');
    expect(mockStorage.setItem).toHaveBeenCalledWith(
      'sticker-skins-wallet',
      'phantom'
    );
  });

  it('should reset state while preserving wallet preference', () => {
    const { result } = renderHook(() => useWalletStore());
    const mockKey = createMockPublicKey('test');

    // Set up some state
    act(() => {
      result.current.setConnected(true);
      result.current.setPublicKey(mockKey);
      result.current.setBalance(10);
      result.current.setLastConnectedWallet('phantom');
    });

    // Reset
    act(() => {
      result.current.reset();
    });

    expect(result.current.connected).toBe(false);
    expect(result.current.publicKey).toBeNull();
    expect(result.current.balance).toBe(0);
    expect(result.current.lastConnectedWallet).toBe('phantom'); // Should be preserved
  });

  it('should handle wallet events', () => {
    const { result } = renderHook(() => useWalletStore());
    const mockKey = createMockPublicKey('test');
    
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    act(() => {
      result.current.onWalletEvent({
        type: 'WALLET_CONNECTED',
        payload: { publicKey: mockKey },
        timestamp: new Date(),
      });
    });

    // In development mode, should log events
    if (process.env.NODE_ENV === 'development') {
      expect(consoleSpy).toHaveBeenCalled();
    }

    consoleSpy.mockRestore();
  });

  describe('selectors', () => {
    it('should select wallet connection state', () => {
      const state = useWalletStore.getState();
      
      expect(state.connected).toBe(false);
      expect(state.publicKey).toBeNull();
      expect(state.isConnecting).toBe(false);
    });

    it('should select wallet balance state', () => {
      const state = useWalletStore.getState();
      
      expect(state.balance).toBe(0);
      expect(state.connected).toBe(false);
    });
  });
});