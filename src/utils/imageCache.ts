import { CacheEntry } from '@/types';
import { CACHE_EXPIRATION, STORAGE_KEYS } from './constants';

// Image cache entry interface
export interface ImageCacheEntry extends CacheEntry<string> {
  url: string;
  blob?: Blob;
  size: number;
  loadTime: number;
}

// Cache statistics interface
export interface CacheStats {
  totalEntries: number;
  totalSize: number;
  hitRate: number;
  missRate: number;
  oldestEntry?: Date;
  newestEntry?: Date;
}

// Preload options interface
export interface PreloadOptions {
  priority?: 'high' | 'low';
  crossOrigin?: 'anonymous' | 'use-credentials';
  timeout?: number;
  retries?: number;
}

/**
 * Image cache manager for efficient image loading and caching
 */
export class ImageCacheManager {
  private cache = new Map<string, ImageCacheEntry>();
  private loadingPromises = new Map<string, Promise<string>>();
  private stats = {
    hits: 0,
    misses: 0,
    totalRequests: 0,
  };
  private maxCacheSize: number;
  private maxEntries: number;

  constructor(maxCacheSize = 50 * 1024 * 1024, maxEntries = 1000) { // 50MB default
    this.maxCacheSize = maxCacheSize;
    this.maxEntries = maxEntries;
    this.loadFromStorage();
  }

  /**
   * Get an image from cache or load it
   */
  async getImage(url: string, options?: PreloadOptions): Promise<string> {
    this.stats.totalRequests++;

    // Check if image is in cache and not expired
    const cached = this.cache.get(url);
    if (cached && !this.isExpired(cached)) {
      this.stats.hits++;
      return cached.data;
    }

    // Check if image is currently being loaded
    const loadingPromise = this.loadingPromises.get(url);
    if (loadingPromise) {
      return loadingPromise;
    }

    // Load the image
    this.stats.misses++;
    const promise = this.loadImage(url, options);
    this.loadingPromises.set(url, promise);

    try {
      const result = await promise;
      this.loadingPromises.delete(url);
      return result;
    } catch (error) {
      this.loadingPromises.delete(url);
      throw error;
    }
  }

  /**
   * Preload multiple images
   */
  async preloadImages(urls: string[], options?: PreloadOptions): Promise<void> {
    const concurrency = 5; // Limit concurrent requests
    const results: Promise<void>[] = [];

    for (let i = 0; i < urls.length; i += concurrency) {
      const batch = urls.slice(i, i + concurrency);
      const batchPromises = batch.map(async (url) => {
        try {
          await this.getImage(url, options);
        } catch (error) {
          console.warn(`Failed to preload image: ${url}`, error);
        }
      });
      
      results.push(...batchPromises);
    }

    await Promise.all(results);
  }

  /**
   * Check if an image is cached
   */
  isCached(url: string): boolean {
    const cached = this.cache.get(url);
    return cached !== undefined && !this.isExpired(cached);
  }

  /**
   * Remove an image from cache
   */
  removeImage(url: string): boolean {
    return this.cache.delete(url);
  }

  /**
   * Clear all cached images
   */
  clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
    this.saveToStorage();
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
    const dates = entries.map(entry => entry.timestamp);

    return {
      totalEntries: entries.length,
      totalSize,
      hitRate: this.stats.totalRequests > 0 ? this.stats.hits / this.stats.totalRequests : 0,
      missRate: this.stats.totalRequests > 0 ? this.stats.misses / this.stats.totalRequests : 0,
      oldestEntry: dates.length > 0 ? new Date(Math.min(...dates.map(d => d.getTime()))) : undefined,
      newestEntry: dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : undefined,
    };
  }

  /**
   * Clean up expired entries and enforce size limits
   */
  cleanup(): void {
    // Remove expired entries
    for (const [url, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        this.cache.delete(url);
      }
    }

    // Enforce size limits
    this.enforceLimits();
    this.saveToStorage();
  }

  /**
   * Create a blob URL for an image
   */
  async getBlobUrl(url: string, options?: PreloadOptions): Promise<string> {
    const cached = this.cache.get(url);
    
    if (cached?.blob && !this.isExpired(cached)) {
      return URL.createObjectURL(cached.blob);
    }

    // Load image as blob
    const blob = await this.loadImageAsBlob(url, options);
    const blobUrl = URL.createObjectURL(blob);

    // Update cache with blob
    if (cached) {
      cached.blob = blob;
    }

    return blobUrl;
  }

  // Private methods

  private async loadImage(url: string, options?: PreloadOptions): Promise<string> {
    const startTime = Date.now();
    const timeout = options?.timeout || 10000;
    const retries = options?.retries || 2;

    let lastError: Error;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const result = await this.performImageLoad(url, timeout, options);
        const loadTime = Date.now() - startTime;

        // Cache the result
        this.cacheImage(url, result, loadTime);
        return result;

      } catch (error) {
        lastError = error as Error;
        if (attempt < retries) {
          await this.sleep(1000 * (attempt + 1)); // Exponential backoff
        }
      }
    }

    throw lastError!;
  }

  private performImageLoad(url: string, timeout: number, options?: PreloadOptions): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timeoutId = setTimeout(() => {
        reject(new Error(`Image load timeout: ${url}`));
      }, timeout);

      img.onload = () => {
        clearTimeout(timeoutId);
        resolve(url);
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error(`Failed to load image: ${url}`));
      };

      if (options?.crossOrigin) {
        img.crossOrigin = options.crossOrigin;
      }

      img.src = url;
    });
  }

  private async loadImageAsBlob(url: string, options?: PreloadOptions): Promise<Blob> {
    const timeout = options?.timeout || 10000;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        mode: options?.crossOrigin ? 'cors' : 'no-cors',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      clearTimeout(timeoutId);
      return blob;

    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private cacheImage(url: string, data: string, loadTime: number): void {
    const now = new Date();
    const entry: ImageCacheEntry = {
      url,
      data,
      timestamp: now,
      expiresAt: new Date(now.getTime() + CACHE_EXPIRATION.IMAGE_CACHE),
      size: this.estimateImageSize(url),
      loadTime,
    };

    this.cache.set(url, entry);
    this.enforceLimits();
    this.saveToStorage();
  }

  private isExpired(entry: ImageCacheEntry): boolean {
    return new Date() > entry.expiresAt;
  }

  private enforceLimits(): void {
    const entries = Array.from(this.cache.entries());
    
    // Sort by timestamp (oldest first)
    entries.sort(([, a], [, b]) => a.timestamp.getTime() - b.timestamp.getTime());

    // Remove entries if we exceed limits
    let totalSize = entries.reduce((sum, [, entry]) => sum + entry.size, 0);
    
    while ((entries.length > this.maxEntries || totalSize > this.maxCacheSize) && entries.length > 0) {
      const [url, entry] = entries.shift()!;
      this.cache.delete(url);
      totalSize -= entry.size;
    }
  }

  private estimateImageSize(url: string): number {
    // Rough estimation based on URL and typical image sizes
    // In a real implementation, you might store actual file sizes
    const extension = url.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 150 * 1024; // ~150KB average
      case 'png':
        return 200 * 1024; // ~200KB average
      case 'gif':
        return 100 * 1024; // ~100KB average
      case 'webp':
        return 100 * 1024; // ~100KB average
      default:
        return 150 * 1024; // Default estimate
    }
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.METADATA_CACHE);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.images) {
          for (const [url, entry] of Object.entries(data.images)) {
            const cacheEntry = entry as ImageCacheEntry;
            cacheEntry.timestamp = new Date(cacheEntry.timestamp);
            cacheEntry.expiresAt = new Date(cacheEntry.expiresAt);
            
            if (!this.isExpired(cacheEntry)) {
              this.cache.set(url, cacheEntry);
            }
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load image cache from storage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      const data = {
        images: Object.fromEntries(this.cache.entries()),
        stats: this.stats,
        lastUpdated: new Date().toISOString(),
      };
      
      localStorage.setItem(STORAGE_KEYS.METADATA_CACHE, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save image cache to storage:', error);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Global image cache instance
let globalImageCache: ImageCacheManager | null = null;

/**
 * Get the global image cache instance
 */
export function getImageCache(): ImageCacheManager {
  if (!globalImageCache) {
    globalImageCache = new ImageCacheManager();
  }
  return globalImageCache;
}

/**
 * Preload a single image with caching
 */
export async function preloadImage(url: string, options?: PreloadOptions): Promise<string> {
  const cache = getImageCache();
  return cache.getImage(url, options);
}

/**
 * Preload multiple images with caching
 */
export async function preloadImages(urls: string[], options?: PreloadOptions): Promise<void> {
  const cache = getImageCache();
  return cache.preloadImages(urls, options);
}

/**
 * Check if an image is cached
 */
export function isImageCached(url: string): boolean {
  const cache = getImageCache();
  return cache.isCached(url);
}

/**
 * Clear the image cache
 */
export function clearImageCache(): void {
  const cache = getImageCache();
  cache.clearCache();
}

/**
 * Get image cache statistics
 */
export function getImageCacheStats(): CacheStats {
  const cache = getImageCache();
  return cache.getStats();
}

/**
 * React hook for preloading images
 */
export function useImagePreloader() {
  const cache = getImageCache();

  const preload = async (urls: string | string[], options?: PreloadOptions) => {
    const urlArray = Array.isArray(urls) ? urls : [urls];
    await cache.preloadImages(urlArray, options);
  };

  const isLoaded = (url: string) => cache.isCached(url);

  const getStats = () => cache.getStats();

  return {
    preload,
    isLoaded,
    getStats,
    clearCache: () => cache.clearCache(),
  };
}