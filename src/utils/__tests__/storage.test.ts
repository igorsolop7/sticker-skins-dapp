import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  StorageManager,
  withRetry,
  createStorageManager,
  fileToUpload,
  getFileSize,
  formatFileSize,
  FileUpload,
  UploadResult,
} from '../storage';
import { MetaplexMetadata } from '../metadata';

// Mock Irys SDK
vi.mock('@irys/sdk', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      upload: vi.fn(),
      getPrice: vi.fn(),
      getLoadedBalance: vi.fn(),
      fund: vi.fn(),
      utils: {
        toAtomic: vi.fn(),
      },
    })),
  };
});

// Mock fetch
global.fetch = vi.fn();

describe('Storage Utils', () => {
  let storageManager: StorageManager;
  let mockMetadata: MetaplexMetadata;

  beforeEach(() => {
    vi.clearAllMocks();
    
    storageManager = new StorageManager({
      provider: 'arweave',
      irysNode: 'node2',
      irysToken: 'solana',
    });

    mockMetadata = {
      name: 'Test Sticker',
      description: 'A test sticker',
      image: 'https://arweave.net/test-hash',
      attributes: [
        { trait_type: 'Color', value: 'Blue' },
      ],
      properties: {
        files: [
          {
            uri: 'https://arweave.net/test-hash',
            type: 'image/png',
          },
        ],
        category: 'image',
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('StorageManager', () => {
    describe('constructor', () => {
      it('should create instance with default retry config', () => {
        const manager = new StorageManager({ provider: 'arweave' });
        expect(manager).toBeInstanceOf(StorageManager);
      });

      it('should accept custom retry config', () => {
        const customRetryConfig = {
          MAX_ATTEMPTS: 5,
          INITIAL_DELAY: 2000,
          BACKOFF_MULTIPLIER: 3,
          MAX_DELAY: 20000,
        };

        const manager = new StorageManager({
          provider: 'arweave',
          retryConfig: customRetryConfig,
        });

        expect(manager).toBeInstanceOf(StorageManager);
      });
    });

    describe('uploadFile', () => {
      it('should upload file successfully to Arweave', async () => {
        const mockUploadResult = {
          id: 'test-arweave-hash',
        };

        // Mock Irys client
        const mockIrysClient = {
          upload: vi.fn().mockResolvedValue(mockUploadResult),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        // Replace the client
        (storageManager as any).irysClient = mockIrysClient;

        const file: FileUpload = {
          data: 'test data',
          contentType: 'text/plain',
          filename: 'test.txt',
        };

        const result = await storageManager.uploadFile(file);

        expect(result.uri).toBe('https://arweave.net/test-arweave-hash');
        expect(result.hash).toBe('test-arweave-hash');
        expect(result.provider).toBe('arweave');
        expect(result.size).toBe(9); // 'test data' length
        expect(mockIrysClient.upload).toHaveBeenCalledWith(file.data, {
          tags: [
            { name: 'Content-Type', value: 'text/plain' },
            { name: 'File-Name', value: 'test.txt' },
          ],
        });
      });

      it('should handle upload errors', async () => {
        const mockIrysClient = {
          upload: vi.fn().mockRejectedValue(new Error('Upload failed')),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const file: FileUpload = {
          data: 'test data',
          contentType: 'text/plain',
        };

        await expect(storageManager.uploadFile(file)).rejects.toThrow('Failed to upload file');
      });

      it('should upload to IPFS when provider is ipfs', async () => {
        const ipfsManager = new StorageManager({
          provider: 'ipfs',
          ipfsGateway: 'https://ipfs.io/ipfs/',
        });

        const mockResponse = {
          ok: true,
          json: () => Promise.resolve({ hash: 'test-ipfs-hash' }),
        };

        (global.fetch as any).mockResolvedValue(mockResponse);

        const file: FileUpload = {
          data: 'test data',
          contentType: 'text/plain',
          filename: 'test.txt',
        };

        const result = await ipfsManager.uploadFile(file);

        expect(result.uri).toBe('https://ipfs.io/ipfs/test-ipfs-hash');
        expect(result.hash).toBe('test-ipfs-hash');
        expect(result.provider).toBe('ipfs');
      });
    });

    describe('uploadMetadata', () => {
      it('should upload metadata as JSON', async () => {
        const mockIrysClient = {
          upload: vi.fn().mockResolvedValue({ id: 'metadata-hash' }),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const result = await storageManager.uploadMetadata(mockMetadata);

        expect(result.uri).toBe('https://arweave.net/metadata-hash');
        expect(mockIrysClient.upload).toHaveBeenCalledWith(
          JSON.stringify(mockMetadata, null, 2),
          {
            tags: [
              { name: 'Content-Type', value: 'application/json' },
              { name: 'File-Name', value: 'metadata.json' },
            ],
          }
        );
      });
    });

    describe('uploadImage', () => {
      it('should upload image data', async () => {
        const mockIrysClient = {
          upload: vi.fn().mockResolvedValue({ id: 'image-hash' }),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const imageData = new Uint8Array([1, 2, 3, 4]);
        const result = await storageManager.uploadImage(imageData, 'image/png', 'test.png');

        expect(result.uri).toBe('https://arweave.net/image-hash');
        expect(mockIrysClient.upload).toHaveBeenCalledWith(imageData, {
          tags: [
            { name: 'Content-Type', value: 'image/png' },
            { name: 'File-Name', value: 'test.png' },
          ],
        });
      });
    });

    describe('uploadBatch', () => {
      it('should upload multiple files in batches', async () => {
        const mockIrysClient = {
          upload: vi.fn()
            .mockResolvedValueOnce({ id: 'hash1' })
            .mockResolvedValueOnce({ id: 'hash2' })
            .mockResolvedValueOnce({ id: 'hash3' }),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const files: FileUpload[] = [
          { data: 'file1', contentType: 'text/plain' },
          { data: 'file2', contentType: 'text/plain' },
          { data: 'file3', contentType: 'text/plain' },
        ];

        const results = await storageManager.uploadBatch(files);

        expect(results).toHaveLength(3);
        expect(results[0].hash).toBe('hash1');
        expect(results[1].hash).toBe('hash2');
        expect(results[2].hash).toBe('hash3');
        expect(mockIrysClient.upload).toHaveBeenCalledTimes(3);
      });
    });

    describe('getUploadCost', () => {
      it('should return cost for Arweave uploads', async () => {
        const mockIrysClient = {
          getPrice: vi.fn().mockResolvedValue('1000000'),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const cost = await storageManager.getUploadCost(1024);

        expect(cost).toBe(1000000);
        expect(mockIrysClient.getPrice).toHaveBeenCalledWith(1024);
      });

      it('should return 0 for IPFS uploads', async () => {
        const ipfsManager = new StorageManager({ provider: 'ipfs' });
        const cost = await ipfsManager.getUploadCost(1024);
        expect(cost).toBe(0);
      });

      it('should handle price fetch errors gracefully', async () => {
        const mockIrysClient = {
          getPrice: vi.fn().mockRejectedValue(new Error('Price fetch failed')),
          getLoadedBalance: vi.fn().mockResolvedValue({ lt: () => false }),
        };

        (storageManager as any).irysClient = mockIrysClient;

        const cost = await storageManager.getUploadCost(1024);
        expect(cost).toBe(0);
      });
    });

    describe('verifyUpload', () => {
      it('should verify successful upload', async () => {
        (global.fetch as any).mockResolvedValue({ ok: true });

        const isValid = await storageManager.verifyUpload('https://arweave.net/test-hash');
        expect(isValid).toBe(true);
      });

      it('should handle verification failures', async () => {
        (global.fetch as any).mockResolvedValue({ ok: false });

        const isValid = await storageManager.verifyUpload('https://arweave.net/test-hash');
        expect(isValid).toBe(false);
      });

      it('should handle network errors during verification', async () => {
        (global.fetch as any).mockRejectedValue(new Error('Network error'));

        const isValid = await storageManager.verifyUpload('https://arweave.net/test-hash');
        expect(isValid).toBe(false);
      });
    });
  });

  describe('withRetry', () => {
    it('should succeed on first attempt', async () => {
      const operation = vi.fn().mockResolvedValue('success');
      const result = await withRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and eventually succeed', async () => {
      const operation = vi.fn()
        .mockRejectedValueOnce(new Error('Attempt 1 failed'))
        .mockRejectedValueOnce(new Error('Attempt 2 failed'))
        .mockResolvedValue('success');

      const result = await withRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('should throw error after max attempts', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Always fails'));

      await expect(withRetry(operation, { 
        MAX_ATTEMPTS: 2, 
        INITIAL_DELAY: 10, 
        BACKOFF_MULTIPLIER: 2, 
        MAX_DELAY: 100 
      })).rejects.toThrow('Always fails');

      expect(operation).toHaveBeenCalledTimes(2);
    });
  });

  describe('createStorageManager', () => {
    it('should create manager with default config', () => {
      const manager = createStorageManager();
      expect(manager).toBeInstanceOf(StorageManager);
    });

    it('should create manager with custom overrides', () => {
      const manager = createStorageManager({
        provider: 'ipfs',
        ipfsGateway: 'https://custom-gateway.com/ipfs/',
      });
      expect(manager).toBeInstanceOf(StorageManager);
    });
  });

  describe('fileToUpload', () => {
    it('should convert File to FileUpload', async () => {
      const mockFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
      
      const fileUpload = await fileToUpload(mockFile);

      expect(fileUpload.contentType).toBe('text/plain');
      expect(fileUpload.filename).toBe('test.txt');
      expect(fileUpload.data).toBeInstanceOf(Uint8Array);
    });

    it('should handle file read errors', async () => {
      const mockFile = {
        type: 'text/plain',
        name: 'test.txt',
      } as File;

      // Mock FileReader to simulate error
      const originalFileReader = global.FileReader;
      global.FileReader = vi.fn().mockImplementation(() => ({
        readAsArrayBuffer: vi.fn().mockImplementation(function() {
          setTimeout(() => this.onerror(), 0);
        }),
        onerror: null,
        onload: null,
      })) as any;

      await expect(fileToUpload(mockFile)).rejects.toThrow('Failed to read file');

      global.FileReader = originalFileReader;
    });
  });

  describe('getFileSize', () => {
    it('should calculate size for string data', () => {
      expect(getFileSize('hello')).toBe(5);
      expect(getFileSize('hello world')).toBe(11);
    });

    it('should calculate size for buffer data', () => {
      const buffer = Buffer.from('hello');
      expect(getFileSize(buffer)).toBe(5);
    });

    it('should calculate size for Uint8Array data', () => {
      const array = new Uint8Array([1, 2, 3, 4, 5]);
      expect(getFileSize(array)).toBe(5);
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0.0 B');
      expect(formatFileSize(512)).toBe('512.0 B');
      expect(formatFileSize(1024)).toBe('1.0 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1.0 GB');
    });

    it('should handle large file sizes', () => {
      const largeSize = 1024 * 1024 * 1024 * 2.5; // 2.5 GB
      expect(formatFileSize(largeSize)).toBe('2.5 GB');
    });
  });
});