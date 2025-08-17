import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WalletButton } from '../WalletButton';
import { useWallet } from '@/hooks/useWallet';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { createMockPublicKey } from '@/test/mocks/wallet';

// Mock the hooks
vi.mock('@/hooks/useWallet');
vi.mock('@solana/wallet-adapter-react-ui');

const mockUseWallet = vi.mocked(useWallet);
const mockUseWalletModal = vi.mocked(useWalletModal);

describe('WalletButton', () => {
  const mockSetVisible = vi.fn();
  const mockConnect = vi.fn();
  const mockDisconnect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseWalletModal.mockReturnValue({
      setVisible: mockSetVisible,
      visible: false,
    });
  });

  it('should render connect button when wallet is not connected', () => {
    mockUseWallet.mockReturnValue({
      connected: false,
      publicKey: null,
      balance: 0,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton />);

    expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
  });

  it('should render connecting state', () => {
    mockUseWallet.mockReturnValue({
      connected: false,
      publicKey: null,
      balance: 0,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: true,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton />);

    expect(screen.getByText('Connecting...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should render connected state with wallet info', () => {
    const mockPublicKey = createMockPublicKey('test');
    
    mockUseWallet.mockReturnValue({
      connected: true,
      publicKey: mockPublicKey,
      balance: 1.5,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton showBalance={true} showAddress={true} />);

    expect(screen.getByText(/8qN1.*Cqbd/)).toBeInTheDocument(); // Truncated address
    expect(screen.getByText('1.5000 SOL')).toBeInTheDocument();
    expect(screen.getByText('Disconnect')).toBeInTheDocument();
  });

  it('should show wallet modal when connect button is clicked', async () => {
    mockUseWallet.mockReturnValue({
      connected: false,
      publicKey: null,
      balance: 0,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton />);

    fireEvent.click(screen.getByText('Connect Wallet'));

    await waitFor(() => {
      expect(mockSetVisible).toHaveBeenCalledWith(true);
    });
  });

  it('should disconnect wallet when disconnect button is clicked', async () => {
    const mockPublicKey = createMockPublicKey('test');
    
    mockUseWallet.mockReturnValue({
      connected: true,
      publicKey: mockPublicKey,
      balance: 1.5,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton />);

    fireEvent.click(screen.getByText('Disconnect'));

    await waitFor(() => {
      expect(mockDisconnect).toHaveBeenCalled();
    });
  });

  it('should display error message when there is an error', () => {
    mockUseWallet.mockReturnValue({
      connected: false,
      publicKey: null,
      balance: 0,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: {
        message: 'Wallet not found',
        code: 'WALLET_NOT_FOUND',
        connectionIssue: false,
      },
      clearError: vi.fn(),
    });

    render(<WalletButton />);

    expect(screen.getByText('Wallet not found')).toBeInTheDocument();
  });

  it('should hide balance when showBalance is false', () => {
    const mockPublicKey = createMockPublicKey('test');
    
    mockUseWallet.mockReturnValue({
      connected: true,
      publicKey: mockPublicKey,
      balance: 1.5,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton showBalance={false} />);

    expect(screen.queryByText('1.5000 SOL')).not.toBeInTheDocument();
  });

  it('should hide address when showAddress is false', () => {
    const mockPublicKey = createMockPublicKey('test');
    
    mockUseWallet.mockReturnValue({
      connected: true,
      publicKey: mockPublicKey,
      balance: 1.5,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    render(<WalletButton showAddress={false} />);

    expect(screen.queryByText(/8qN1.*Cqbd/)).not.toBeInTheDocument();
  });

  it('should apply different variants correctly', () => {
    mockUseWallet.mockReturnValue({
      connected: false,
      publicKey: null,
      balance: 0,
      connect: mockConnect,
      disconnect: mockDisconnect,
      refreshBalance: vi.fn(),
      isConnecting: false,
      error: null,
      clearError: vi.fn(),
    });

    const { rerender } = render(<WalletButton variant="outline" />);
    
    let button = screen.getByText('Connect Wallet');
    expect(button).toHaveClass('border-2', 'border-blue-600');

    rerender(<WalletButton variant="secondary" />);
    
    button = screen.getByText('Connect Wallet');
    expect(button).toHaveClass('bg-gray-600');
  });
});