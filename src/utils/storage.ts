import Irys from '@irys/sdk';
import { MetaplexMetadata } from './metadata';
import { RETRY_CONFIG } from './constants';

// Storage configuration
export interface StorageConfig {
  provider: 'arweave' | 'ipfs';
  irysNode?: string;
  irysToken?: string;
  ipfsGateway?: string;
  retryConfig?: typeof RETRY_CONFIG;
}

// Upload result interface
export interface UploadResult {
  uri: string;
  hash?: string;
  size: number;
  provider: 'arweave' | 'ipfs';
  timestamp: Date;
}

// File upload interface
export interface FileUpload {
  data: Buffer | Uint8Array | string;
  contentType: string;
  filename?: string;
}

/**
 * Storage manager for handling IPFS and Arweave uploads
 */
export class StorageManager {
  private config: StorageConfig;
  private irysClient?: Irys;

  constructor(config: StorageConfig) {
    this.config = {
      retryConfig: RETRY_CONFIG,
      ...config,
    };
  }

  /**
   * Initialize the storage client
   */
  async initialize(): Promise<void> {
    if (this.config.provider === 'arweave') {
      await this.initializeIrys();
    }
  }

  /**
   * Upload a file to the configured storage provider
   */
  async uploadFile(file: FileUpload): Promise<UploadResult> {
    const startTime = Date.now();
    
    try {
      let result: UploadResult;
      
      if (this.config.provider === 'arweave') {
        result = await this.uploadToArweave(file);
      } else {
        result = await this.uploadToIPFS(file);
      }
      
      console.log(`File uploaded successfully in ${Date.now() - startTime}ms:`, result.uri);
      return result;
      
    } catch (error) {
      console.error('File upload failed:', error);
      throw new Error(`Failed to upload file: ${error}`);
    }
  }

  /**
   * Upload metadata JSON to storage
   */
  async uploadMetadata(metadata: MetaplexMetadata): Promise<UploadResult> {
    const metadataJson = JSON.stringify(metadata, null, 2);
    const file: FileUpload = {
      data: metadataJson,
      contentType: 'application/json',
      filename: 'metadata.json',
    };

    return this.uploadFile(file);
  }

  /**
   * Upload image file to storage
   */
  async uploadImage(imageData: Buffer | Uint8Array, contentType: string, filename?: string): Promise<UploadResult> {
    const file: FileUpload = {
      data: imageData,
      contentType,
      filename,
    };

    return this.uploadFile(file);
  }

  /**
   * Batch upload multiple files
   */
  async uploadBatch(files: FileUpload[]): Promise<UploadResult[]> {
    const results: UploadResult[] = [];
    
    // Upload files in parallel with concurrency limit
    const concurrency = 3;
    for (let i = 0; i < files.length; i += concurrency) {
      const batch = files.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map(file => this.uploadFile(file))
      );
      results.push(...batchResults);
    }
    
    return results;
  }

  /**
   * Get the cost estimate for uploading data
   */
  async getUploadCost(dataSize: number): Promise<number> {
    if (this.config.provider === 'arweave' && this.irysClient) {
      try {
        const price = await this.irysClient.getPrice(dataSize);
        return parseFloat(price.toString());
      } catch (error) {
        console.warn('Failed to get upload cost:', error);
        return 0;
      }
    }
    
    // IPFS is typically free for uploads
    return 0;
  }

  /**
   * Check if a URI is accessible
   */
  async verifyUpload(uri: string): Promise<boolean> {
    try {
      const response = await fetch(uri, { method: 'HEAD' });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Private methods

  private async initializeIrys(): Promise<void> {
    if (!this.config.irysNode || !this.config.irysToken) {
      throw new Error('Irys node and token are required for Arweave uploads');
    }

    try {
      this.irysClient = new Irys({
        network: this.config.irysNode,
        token: this.config.irysToken,
        key: process.env.ARWEAVE_PRIVATE_KEY,
      });

      // Fund the account if needed
      await this.ensureFunding();
      
    } catch (error) {
      throw new Error(`Failed to initialize Irys client: ${error}`);
    }
  }

  private async uploadToArweave(file: FileUpload): Promise<UploadResult> {
    if (!this.irysClient) {
      throw new Error('Irys client not initialized');
    }

    const tags = [
      { name: 'Content-Type', value: file.contentType },
    ];

    if (file.filename) {
      tags.push({ name: 'File-Name', value: file.filename });
    }

    try {
      const response = await this.irysClient.upload(file.data, { tags });
      
      return {
        uri: `https://arweave.net/${response.id}`,
        hash: response.id,
        size: Buffer.byteLength(file.data),
        provider: 'arweave',
        timestamp: new Date(),
      };
      
    } catch (error) {
      throw new Error(`Arweave upload failed: ${error}`);
    }
  }

  private async uploadToIPFS(file: FileUpload): Promise<UploadResult> {
    // For IPFS, we'll use a public gateway or service
    // In production, you'd want to use a dedicated IPFS service like Pinata or Infura
    
    const gateway = this.config.ipfsGateway || 'https://ipfs.io/ipfs/';
    
    try {
      // This is a simplified implementation
      // In practice, you'd use an IPFS client library or service API
      const formData = new FormData();
      const blob = new Blob([file.data], { type: file.contentType });
      formData.append('file', blob, file.filename || 'upload');

      // Note: This would need to be replaced with actual IPFS service endpoint
      const response = await fetch('/api/ipfs/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`IPFS upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        uri: `${gateway}${result.hash}`,
        hash: result.hash,
        size: Buffer.byteLength(file.data),
        provider: 'ipfs',
        timestamp: new Date(),
      };
      
    } catch (error) {
      throw new Error(`IPFS upload failed: ${error}`);
    }
  }

  private async ensureFunding(): Promise<void> {
    if (!this.irysClient) return;

    try {
      const balance = await this.irysClient.getLoadedBalance();
      const minBalance = this.irysClient.utils.toAtomic(0.01); // 0.01 AR minimum

      if (balance.lt(minBalance)) {
        console.log('Funding Irys account...');
        await this.irysClient.fund(minBalance);
      }
    } catch (error) {
      console.warn('Failed to check/fund Irys balance:', error);
    }
  }
}

/**
 * Retry wrapper for upload operations
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  config = RETRY_CONFIG
): Promise<T> {
  let lastError: Error;
  let delay = config.INITIAL_DELAY;

  for (let attempt = 1; attempt <= config.MAX_ATTEMPTS; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === config.MAX_ATTEMPTS) {
        break;
      }

      console.warn(`Attempt ${attempt} failed, retrying in ${delay}ms:`, error);
      await sleep(delay);
      delay = Math.min(delay * config.BACKOFF_MULTIPLIER, config.MAX_DELAY);
    }
  }

  throw lastError!;
}

/**
 * Create a storage manager instance with default configuration
 */
export function createStorageManager(overrides?: Partial<StorageConfig>): StorageManager {
  const defaultConfig: StorageConfig = {
    provider: 'arweave',
    irysNode: process.env.NEXT_PUBLIC_IRYS_NODE || 'node2',
    irysToken: process.env.NEXT_PUBLIC_IRYS_TOKEN || 'solana',
    ipfsGateway: process.env.NEXT_PUBLIC_IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
    retryConfig: RETRY_CONFIG,
  };

  return new StorageManager({ ...defaultConfig, ...overrides });
}

/**
 * Utility function to convert File to FileUpload
 */
export function fileToUpload(file: File): Promise<FileUpload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      resolve({
        data: new Uint8Array(reader.result as ArrayBuffer),
        contentType: file.type,
        filename: file.name,
      });
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Utility function to get file size in bytes
 */
export function getFileSize(data: Buffer | Uint8Array | string): number {
  if (typeof data === 'string') {
    return Buffer.byteLength(data, 'utf8');
  }
  return data.length;
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

// Helper function
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}