import { 
  truncateAddress, 
  isValidPublicKey, 
  formatBalance, 
  formatBalanceWithSymbol,
  copyToClipboard,
  getWalletIcon
} from '../index';
import { PublicKey } from '@solana/web3.js';

describe('Wallet utilities', () => {
  describe('truncateAddress', () => {
    it('should truncate long addresses correctly', () => {
      const address = '11111111111111111111111111111112';
      const result = truncateAddress(address);
      expect(result).toBe('1111...1112');
    });

    it('should truncate with custom character count', () => {
      const address = '11111111111111111111111111111112';
      const result = truncateAddress(address, 6);
      expect(result).toBe('111111...111112');
    });

    it('should return full address if shorter than truncation length', () => {
      const address = '1234567';
      const result = truncateAddress(address, 4);
      expect(result).toBe('1234567');
    });

    it('should work with PublicKey objects', () => {
      const publicKey = new PublicKey('11111111111111111111111111111112');
      const result = truncateAddress(publicKey);
      expect(result).toBe('1111...1112');
    });
  });

  describe('isValidPublicKey', () => {
    it('should return true for valid public key', () => {
      const validKey = '11111111111111111111111111111112';
      expect(isValidPublicKey(validKey)).toBe(true);
    });

    it('should return false for invalid public key', () => {
      const invalidKey = 'invalid-key';
      expect(isValidPublicKey(invalidKey)).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isValidPublicKey('')).toBe(false);
    });
  });

  describe('formatBalance', () => {
    it('should format balance with default decimals', () => {
      expect(formatBalance(1.23456789)).toBe('1.2346');
    });

    it('should format balance with custom decimals', () => {
      expect(formatBalance(1.23456789, 2)).toBe('1.23');
    });

    it('should return "0" for zero balance', () => {
      expect(formatBalance(0)).toBe('0');
    });

    it('should return "< 0.0001" for very small balances', () => {
      expect(formatBalance(0.00001)).toBe('< 0.0001');
    });
  });

  describe('formatBalanceWithSymbol', () => {
    it('should format balance with default SOL symbol', () => {
      expect(formatBalanceWithSymbol(1.5)).toBe('1.5000 SOL');
    });

    it('should format balance with custom symbol', () => {
      expect(formatBalanceWithSymbol(1.5, 'USDC')).toBe('1.5000 USDC');
    });

    it('should format balance with custom decimals and symbol', () => {
      expect(formatBalanceWithSymbol(1.23456, 'ETH', 2)).toBe('1.23 ETH');
    });
  });

  describe('copyToClipboard', () => {
    beforeEach(() => {
      // Reset clipboard mock
      vi.clearAllMocks();
    });

    it('should copy text to clipboard successfully', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined);
      // Use vi.stubGlobal to mock navigator.clipboard
      vi.stubGlobal('navigator', {
        clipboard: { writeText: mockWriteText }
      });

      const result = await copyToClipboard('test text');
      
      expect(result).toBe(true);
      expect(mockWriteText).toHaveBeenCalledWith('test text');
    });

    it('should handle clipboard API failure and use fallback', async () => {
      const mockWriteText = vi.fn().mockRejectedValue(new Error('Clipboard failed'));
      vi.stubGlobal('navigator', {
        clipboard: { writeText: mockWriteText }
      });

      // Mock document methods for fallback
      const mockTextArea = {
        value: '',
        style: {},
        focus: vi.fn(),
        select: vi.fn(),
      };
      const mockCreateElement = vi.fn().mockReturnValue(mockTextArea);
      const mockAppendChild = vi.fn();
      const mockRemoveChild = vi.fn();
      const mockExecCommand = vi.fn().mockReturnValue(true);

      vi.stubGlobal('document', {
        createElement: mockCreateElement,
        body: {
          appendChild: mockAppendChild,
          removeChild: mockRemoveChild,
        },
        execCommand: mockExecCommand,
      });

      const result = await copyToClipboard('test text');
      
      expect(result).toBe(true);
      expect(mockCreateElement).toHaveBeenCalledWith('textarea');
      expect(mockTextArea.value).toBe('test text');
    });

    it('should return false when both clipboard API and fallback fail', async () => {
      const mockWriteText = vi.fn().mockRejectedValue(new Error('Clipboard failed'));
      vi.stubGlobal('navigator', {
        clipboard: { writeText: mockWriteText }
      });

      // Mock document methods to fail
      vi.stubGlobal('document', {
        createElement: vi.fn().mockImplementation(() => {
          throw new Error('createElement failed');
        }),
      });

      const result = await copyToClipboard('test text');
      
      expect(result).toBe(false);
    });
  });

  describe('getWalletIcon', () => {
    it('should return correct icon for known wallets', () => {
      expect(getWalletIcon('Phantom')).toBe('👻');
      expect(getWalletIcon('Solflare')).toBe('🔥');
      expect(getWalletIcon('Torus')).toBe('🌀');
      expect(getWalletIcon('Ledger')).toBe('🔒');
    });

    it('should return default icon for unknown wallets', () => {
      expect(getWalletIcon('Unknown Wallet')).toBe('👛');
    });

    it('should handle wallet names with spaces and different cases', () => {
      expect(getWalletIcon('Math Wallet')).toBe('📱');
      expect(getWalletIcon('PHANTOM')).toBe('👻');
      expect(getWalletIcon('sol flare')).toBe('🔥');
    });
  });
});