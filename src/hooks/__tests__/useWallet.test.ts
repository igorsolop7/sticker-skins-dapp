import { renderHook, act } from '@testing-library/react';
import { useWallet } from '../useWallet';
import { mockWalletContextValue, mockConnectionContextValue } from '@/test/mocks/wallet';

// Mock the wallet adapter hooks
vi.mock('@solana/wallet-adapter-react', () => ({
  useWallet: vi.fn(() => mockWalletContextValue),
  useConnection: vi.fn(() => mockConnectionContextValue),
}));

describe('useWallet', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return initial wallet state', async () => {
    const { result } = renderHook(() => useWallet());

    // Wait for initial effects to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.connected).toBe(true);
    expect(result.current.publicKey).toBeTruthy();
    expect(result.current.balance).toBe(1); // Should be 1 SOL from mock
    expect(result.current.error).toBeNull();
  });

  it('should connect wallet successfully', async () => {
    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.connect();
    });

    expect(mockWalletContextValue.connect).toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it('should disconnect wallet successfully', async () => {
    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.disconnect();
    });

    expect(mockWalletContextValue.disconnect).toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it('should refresh balance successfully', async () => {
    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.refreshBalance();
    });

    expect(mockConnectionContextValue.connection.getBalance).toHaveBeenCalled();
    expect(result.current.balance).toBe(1); // 1 SOL (1000000000 lamports / LAMPORTS_PER_SOL)
  });

  it('should handle connection errors', async () => {
    const mockError = new Error('Connection failed');
    mockWalletContextValue.connect = vi.fn().mockRejectedValue(mockError);

    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toContain('Connection failed');
  });

  it('should handle balance fetch errors', async () => {
    const mockError = new Error('Network error');
    mockConnectionContextValue.connection.getBalance = vi.fn().mockRejectedValue(mockError);

    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.refreshBalance();
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toContain('Failed to fetch wallet balance');
  });

  it('should clear errors', async () => {
    const mockError = new Error('Test error');
    mockWalletContextValue.connect = vi.fn().mockRejectedValue(mockError);

    const { result } = renderHook(() => useWallet());

    // Trigger an error
    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.error).toBeTruthy();

    // Clear the error
    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it('should set balance to 0 when wallet is not connected', async () => {
    // Mock disconnected state
    const disconnectedMockValue = {
      ...mockWalletContextValue,
      connected: false,
      publicKey: null,
    };

    const { useWallet: mockUseWallet } = await import('@solana/wallet-adapter-react');
    vi.mocked(mockUseWallet).mockReturnValue(disconnectedMockValue);

    const { result } = renderHook(() => useWallet());

    await act(async () => {
      await result.current.refreshBalance();
    });

    expect(result.current.balance).toBe(0);
  });
});