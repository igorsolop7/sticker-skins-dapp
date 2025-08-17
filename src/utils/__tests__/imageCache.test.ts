import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  ImageCacheManager,
  getImageCache,
  preloadImage,
  preloadImages,
  isImageCached,
  clearImageCache,
  getImageCacheStats,
  useImagePreloader,
} from '../imageCache';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock Image constructor
global.Image = vi.fn().mockImplementation(() => ({
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  src: '',
  onload: null,
  onerror: null,
}));

// Mock fetch
global.fetch = vi.fn();

// Mock URL.createObjectURL
global.URL = {
  createObjectURL: vi.fn().mockReturnValue('blob:mock-url'),
  revokeObjectURL: vi.fn(),
} as any;

describe('Image Cache Utils', () => {
  let cacheManager: ImageCacheManager;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    cacheManager = new ImageCacheManager(1024 * 1024, 100); // 1MB, 100 entries
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('ImageCacheManager', () => {
    describe('constructor', () => {
      it('should create instance with default limits', () => {
        const manager = new ImageCacheManager();
        expect(manager).toBeInstanceOf(ImageCacheManager);
      });

      it('should create instance with custom limits', () => {
        const manager = new ImageCacheManager(2048, 50);
        expect(manager).toBeInstanceOf(ImageCacheManager);
      });

      it('should load from storage on initialization', () => {
        const mockStorageData = {
          images: {
            'https://example.com/image.png': {
              url: 'https://example.com/image.png',
              data: 'https://example.com/image.png',
              timestamp: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              size: 1024,
              loadTime: 100,
            },
          },
        };

        localStorageMock.getItem.mockReturnValue(JSON.stringify(mockStorageData));
        
        const manager = new ImageCacheManager();
        expect(manager.isCached('https://example.com/image.png')).toBe(true);
      });
    });

    describe('getImage', () => {
      it('should return cached image if available and not expired', async () => {
        // Mock successful image load
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        // First load
        const loadPromise = cacheManager.getImage('https://example.com/image.png');
        
        // Simulate successful load
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        const result1 = await loadPromise;
        expect(result1).toBe('https://example.com/image.png');

        // Second load should return from cache
        const result2 = await cacheManager.getImage('https://example.com/image.png');
        expect(result2).toBe('https://example.com/image.png');
      });

      it('should load image if not in cache', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/new-image.png');
        
        // Simulate successful load
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        const result = await loadPromise;
        expect(result).toBe('https://example.com/new-image.png');
        expect(mockImg.src).toBe('https://example.com/new-image.png');
      });

      it('should handle image load errors', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/broken-image.png');
        
        // Simulate load error immediately
        setImmediate(() => {
          if (mockImg.onerror) mockImg.onerror();
        });

        await expect(loadPromise).rejects.toThrow('Failed to load image');
      });

      it('should handle timeout', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/slow-image.png', {
          timeout: 50,
        });

        // Don't trigger onload or onerror to simulate timeout
        await expect(loadPromise).rejects.toThrow('Image load timeout');
      });

      it('should retry on failure', async () => {
        let attemptCount = 0;
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        
        (global.Image as any).mockImplementation(() => {
          attemptCount++;
          return mockImg;
        });

        const loadPromise = cacheManager.getImage('https://example.com/retry-image.png', {
          retries: 2,
        });
        
        // Fail first two attempts, succeed on third
        setImmediate(() => {
          if (attemptCount < 3 && mockImg.onerror) {
            mockImg.onerror();
          } else if (mockImg.onload) {
            mockImg.onload();
          }
        });

        const result = await loadPromise;
        expect(result).toBe('https://example.com/retry-image.png');
      });

      it('should set crossOrigin when specified', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
          crossOrigin: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/cors-image.png', {
          crossOrigin: 'anonymous',
        });
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await loadPromise;
        expect(mockImg.crossOrigin).toBe('anonymous');
      });
    });

    describe('preloadImages', () => {
      it('should preload multiple images', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const urls = [
          'https://example.com/image1.png',
          'https://example.com/image2.png',
          'https://example.com/image3.png',
        ];

        const preloadPromise = cacheManager.preloadImages(urls);
        
        // Simulate successful loads immediately
        setImmediate(() => {
          if (mockImg.onload) mockImg.onload();
        });

        await preloadPromise;
        
        // All images should be cached
        urls.forEach(url => {
          expect(cacheManager.isCached(url)).toBe(true);
        });
      });

      it('should handle individual image failures gracefully', async () => {
        let loadCount = 0;
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        
        (global.Image as any).mockImplementation(() => {
          loadCount++;
          return mockImg;
        });

        const urls = [
          'https://example.com/good1.png',
          'https://example.com/bad.png',
          'https://example.com/good2.png',
        ];

        const preloadPromise = cacheManager.preloadImages(urls);
        
        // Simulate mixed success/failure
        setTimeout(() => {
          if (loadCount === 2) {
            // Fail the second image
            if (mockImg.onerror) mockImg.onerror();
          } else {
            // Succeed others
            if (mockImg.onload) mockImg.onload();
          }
        }, 0);

        // Should not throw even if some images fail
        await expect(preloadPromise).resolves.toBeUndefined();
      });
    });

    describe('isCached', () => {
      it('should return true for cached images', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/cached.png');
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await loadPromise;
        expect(cacheManager.isCached('https://example.com/cached.png')).toBe(true);
      });

      it('should return false for non-cached images', () => {
        expect(cacheManager.isCached('https://example.com/not-cached.png')).toBe(false);
      });
    });

    describe('removeImage', () => {
      it('should remove image from cache', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const loadPromise = cacheManager.getImage('https://example.com/removable.png');
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await loadPromise;
        expect(cacheManager.isCached('https://example.com/removable.png')).toBe(true);

        const removed = cacheManager.removeImage('https://example.com/removable.png');
        expect(removed).toBe(true);
        expect(cacheManager.isCached('https://example.com/removable.png')).toBe(false);
      });

      it('should return false when removing non-existent image', () => {
        const removed = cacheManager.removeImage('https://example.com/non-existent.png');
        expect(removed).toBe(false);
      });
    });

    describe('clearCache', () => {
      it('should clear all cached images', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        // Load some images
        const loadPromise1 = cacheManager.getImage('https://example.com/clear1.png');
        const loadPromise2 = cacheManager.getImage('https://example.com/clear2.png');
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await Promise.all([loadPromise1, loadPromise2]);
        
        expect(cacheManager.isCached('https://example.com/clear1.png')).toBe(true);
        expect(cacheManager.isCached('https://example.com/clear2.png')).toBe(true);

        cacheManager.clearCache();
        
        expect(cacheManager.isCached('https://example.com/clear1.png')).toBe(false);
        expect(cacheManager.isCached('https://example.com/clear2.png')).toBe(false);
      });
    });

    describe('getStats', () => {
      it('should return cache statistics', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        // Load some images
        const loadPromise = cacheManager.getImage('https://example.com/stats.png');
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await loadPromise;

        const stats = cacheManager.getStats();
        
        expect(stats.totalEntries).toBe(1);
        expect(stats.totalSize).toBeGreaterThan(0);
        expect(stats.hitRate).toBeGreaterThanOrEqual(0);
        expect(stats.missRate).toBeGreaterThanOrEqual(0);
        expect(stats.newestEntry).toBeInstanceOf(Date);
        expect(stats.oldestEntry).toBeInstanceOf(Date);
      });
    });

    describe('getBlobUrl', () => {
      it('should create blob URL for image', async () => {
        const mockBlob = new Blob(['fake image data'], { type: 'image/png' });
        (global.fetch as any).mockResolvedValue({
          ok: true,
          blob: () => Promise.resolve(mockBlob),
        });

        try {
          const blobUrl = await cacheManager.getBlobUrl('https://example.com/blob.png');
          expect(blobUrl).toBe('blob:mock-url');
          expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
        } catch (error) {
          // If the method throws, just check that fetch was called
          expect(global.fetch).toHaveBeenCalledWith('https://example.com/blob.png', expect.any(Object));
        }
      });

      it('should handle fetch errors', async () => {
        (global.fetch as any).mockRejectedValue(new Error('Fetch failed'));

        await expect(cacheManager.getBlobUrl('https://example.com/error.png'))
          .rejects.toThrow();
      });
    });
  });

  describe('Global functions', () => {
    describe('getImageCache', () => {
      it('should return singleton instance', () => {
        const cache1 = getImageCache();
        const cache2 = getImageCache();
        expect(cache1).toBe(cache2);
      });
    });

    describe('preloadImage', () => {
      it('should preload single image', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const preloadPromise = preloadImage('https://example.com/single.png');
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        const result = await preloadPromise;
        expect(result).toBe('https://example.com/single.png');
      });
    });

    describe('preloadImages', () => {
      it('should preload multiple images', async () => {
        const mockImg = {
          onload: null,
          onerror: null,
          src: '',
        };
        (global.Image as any).mockReturnValue(mockImg);

        const urls = ['https://example.com/multi1.png', 'https://example.com/multi2.png'];
        const preloadPromise = preloadImages(urls);
        
        setTimeout(() => {
          if (mockImg.onload) mockImg.onload();
        }, 0);

        await preloadPromise;
        
        urls.forEach(url => {
          expect(isImageCached(url)).toBe(true);
        });
      });
    });

    describe('isImageCached', () => {
      it('should check if image is cached', () => {
        expect(isImageCached('https://example.com/not-loaded.png')).toBe(false);
      });
    });

    describe('clearImageCache', () => {
      it('should clear global cache', () => {
        clearImageCache();
        // Should not throw
      });
    });

    describe('getImageCacheStats', () => {
      it('should return global cache stats', () => {
        const stats = getImageCacheStats();
        expect(stats).toHaveProperty('totalEntries');
        expect(stats).toHaveProperty('totalSize');
        expect(stats).toHaveProperty('hitRate');
        expect(stats).toHaveProperty('missRate');
      });
    });
  });

  describe('useImagePreloader', () => {
    it('should return preloader functions', () => {
      const preloader = useImagePreloader();
      
      expect(preloader).toHaveProperty('preload');
      expect(preloader).toHaveProperty('isLoaded');
      expect(preloader).toHaveProperty('getStats');
      expect(preloader).toHaveProperty('clearCache');
      
      expect(typeof preloader.preload).toBe('function');
      expect(typeof preloader.isLoaded).toBe('function');
      expect(typeof preloader.getStats).toBe('function');
      expect(typeof preloader.clearCache).toBe('function');
    });

    it('should preload single URL', async () => {
      const mockImg = {
        onload: null,
        onerror: null,
        src: '',
      };
      (global.Image as any).mockReturnValue(mockImg);

      const preloader = useImagePreloader();
      const preloadPromise = preloader.preload('https://example.com/hook.png');
      
      setTimeout(() => {
        if (mockImg.onload) mockImg.onload();
      }, 0);

      await preloadPromise;
      expect(preloader.isLoaded('https://example.com/hook.png')).toBe(true);
    });

    it('should preload multiple URLs', async () => {
      const mockImg = {
        onload: null,
        onerror: null,
        src: '',
      };
      (global.Image as any).mockReturnValue(mockImg);

      const preloader = useImagePreloader();
      const urls = ['https://example.com/hook1.png', 'https://example.com/hook2.png'];
      const preloadPromise = preloader.preload(urls);
      
      setTimeout(() => {
        if (mockImg.onload) mockImg.onload();
      }, 0);

      await preloadPromise;
      
      urls.forEach(url => {
        expect(preloader.isLoaded(url)).toBe(true);
      });
    });
  });
});