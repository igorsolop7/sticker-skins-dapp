import { describe, it, expect, beforeEach } from 'vitest';
import {
  generateStickerMetadata,
  validateMetadata,
  createStickerTemplate,
  generateStickerId,
  calculateMetadataHash,
  compressMetadata,
  decompressMetadata,
  MetaplexMetadata,
} from '../metadata';
import { StickerTemplate } from '@/types';

describe('Metadata Utils', () => {
  let mockTemplate: StickerTemplate;
  let mockMetadata: MetaplexMetadata;

  beforeEach(() => {
    mockTemplate = {
      id: 'test_001',
      name: 'Test Sticker',
      description: 'A test sticker for unit testing',
      imageUrl: 'https://example.com/image.png',
      rarity: 'common',
      attributes: [
        { trait_type: 'Color', value: 'Blue' },
        { trait_type: 'Theme', value: 'Test' },
      ],
    };

    mockMetadata = {
      name: 'Test Sticker',
      description: 'A test sticker for unit testing',
      image: 'https://arweave.net/test-hash',
      attributes: [
        { trait_type: 'Color', value: 'Blue' },
        { trait_type: 'Theme', value: 'Test' },
        { trait_type: 'Rarity', value: 'common' },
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

  describe('generateStickerMetadata', () => {
    it('should generate valid Metaplex metadata from template', () => {
      const options = {
        imageUri: 'https://arweave.net/test-hash',
        collectionName: 'Test Collection',
        collectionFamily: 'Sticker Skins',
      };

      const metadata = generateStickerMetadata(mockTemplate, options);

      expect(metadata.name).toBe(mockTemplate.name);
      expect(metadata.description).toBe(mockTemplate.description);
      expect(metadata.image).toBe(options.imageUri);
      expect(metadata.collection?.name).toBe(options.collectionName);
      expect(metadata.collection?.family).toBe(options.collectionFamily);
      expect(metadata.properties.category).toBe('image');
      expect(metadata.properties.files).toHaveLength(1);
      expect(metadata.properties.files[0].uri).toBe(options.imageUri);
    });

    it('should include all template attributes plus rarity and timestamp', () => {
      const options = { imageUri: 'https://arweave.net/test-hash' };
      const metadata = generateStickerMetadata(mockTemplate, options);

      // Should have original attributes plus rarity and created timestamp
      expect(metadata.attributes).toHaveLength(mockTemplate.attributes.length + 2);
      
      // Check original attributes are preserved
      expect(metadata.attributes).toContainEqual({ trait_type: 'Color', value: 'Blue' });
      expect(metadata.attributes).toContainEqual({ trait_type: 'Theme', value: 'Test' });
      
      // Check rarity is added
      expect(metadata.attributes).toContainEqual({ trait_type: 'Rarity', value: 'common' });
      
      // Check created timestamp is added
      const createdAttr = metadata.attributes.find(attr => attr.trait_type === 'Created');
      expect(createdAttr).toBeDefined();
      expect(typeof createdAttr?.value).toBe('string');
    });

    it('should handle creators correctly', () => {
      const options = {
        imageUri: 'https://arweave.net/test-hash',
        creators: [
          { address: '11111111111111111111111111111112', share: 100 },
        ],
      };

      const metadata = generateStickerMetadata(mockTemplate, options);
      expect(metadata.properties.creators).toEqual(options.creators);
    });

    it('should set correct MIME type based on image extension', () => {
      const testCases = [
        { uri: 'https://example.com/image.jpg', expectedType: 'image/jpeg' },
        { uri: 'https://example.com/image.png', expectedType: 'image/png' },
        { uri: 'https://example.com/image.gif', expectedType: 'image/gif' },
        { uri: 'https://example.com/image.webp', expectedType: 'image/webp' },
        { uri: 'https://example.com/image.svg', expectedType: 'image/svg+xml' },
        { uri: 'https://example.com/image.unknown', expectedType: 'image/png' }, // fallback
      ];

      testCases.forEach(({ uri, expectedType }) => {
        const metadata = generateStickerMetadata(mockTemplate, { imageUri: uri });
        expect(metadata.properties.files[0].type).toBe(expectedType);
      });
    });
  });

  describe('validateMetadata', () => {
    it('should validate correct metadata as valid', () => {
      const result = validateMetadata(mockMetadata);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject metadata with missing required fields', () => {
      const invalidMetadata = { ...mockMetadata };
      delete (invalidMetadata as any).name;
      delete (invalidMetadata as any).description;
      delete (invalidMetadata as any).image;

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Name is required and cannot be empty');
      expect(result.errors).toContain('Description is required and cannot be empty');
      expect(result.errors).toContain('Image URI is required and must be a valid URL');
    });

    it('should reject metadata with invalid name length', () => {
      const invalidMetadata = {
        ...mockMetadata,
        name: 'a'.repeat(33), // Too long
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Name must be 32 characters or less');
    });

    it('should reject metadata with invalid description length', () => {
      const invalidMetadata = {
        ...mockMetadata,
        description: 'a'.repeat(2001), // Too long
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Description must be 2000 characters or less');
    });

    it('should reject metadata with invalid image URI', () => {
      const invalidMetadata = {
        ...mockMetadata,
        image: 'not-a-valid-url',
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Image URI is required and must be a valid URL');
    });

    it('should reject metadata with missing properties', () => {
      const invalidMetadata = { ...mockMetadata };
      delete (invalidMetadata as any).properties;

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Properties object is required');
    });

    it('should reject metadata with invalid category', () => {
      const invalidMetadata = {
        ...mockMetadata,
        properties: {
          ...mockMetadata.properties,
          category: 'video' as any,
        },
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Category must be "image" for sticker NFTs');
    });

    it('should validate creator shares sum to 100', () => {
      const invalidMetadata = {
        ...mockMetadata,
        properties: {
          ...mockMetadata.properties,
          creators: [
            { address: '11111111111111111111111111111112', share: 60 },
            { address: '11111111111111111111111111111113', share: 30 },
            // Total is 90, not 100
          ],
        },
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Creator shares must sum to 100');
    });

    it('should validate creator addresses', () => {
      const invalidMetadata = {
        ...mockMetadata,
        properties: {
          ...mockMetadata.properties,
          creators: [
            { address: 'invalid-address', share: 100 },
          ],
        },
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Creator 1 has invalid address');
    });

    it('should validate attributes have required fields', () => {
      const invalidMetadata = {
        ...mockMetadata,
        attributes: [
          { trait_type: '', value: 'test' }, // Empty trait_type
          { trait_type: 'Color', value: null as any }, // Null value
        ],
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Attribute 1 must have a trait_type');
      expect(result.errors).toContain('Attribute 2 must have a value');
    });

    it('should validate external URL if provided', () => {
      const invalidMetadata = {
        ...mockMetadata,
        external_url: 'not-a-valid-url',
      };

      const result = validateMetadata(invalidMetadata);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('External URL must be a valid URL if provided');
    });
  });

  describe('createStickerTemplate', () => {
    it('should create template from valid metadata', () => {
      const template = createStickerTemplate('test_001', mockMetadata, 'https://example.com/image.png');

      expect(template.id).toBe('test_001');
      expect(template.name).toBe(mockMetadata.name);
      expect(template.description).toBe(mockMetadata.description);
      expect(template.imageUrl).toBe('https://example.com/image.png');
      expect(template.rarity).toBe('common');
      expect(template.attributes).toHaveLength(2); // Excludes Rarity and Created attributes
    });

    it('should default to common rarity if not specified', () => {
      const metadataWithoutRarity = {
        ...mockMetadata,
        attributes: mockMetadata.attributes.filter(attr => attr.trait_type !== 'Rarity'),
      };

      const template = createStickerTemplate('test_001', metadataWithoutRarity, 'https://example.com/image.png');
      expect(template.rarity).toBe('common');
    });
  });

  describe('generateStickerId', () => {
    it('should generate unique IDs for different templates', () => {
      const id1 = generateStickerId(mockTemplate);
      const id2 = generateStickerId({ ...mockTemplate, name: 'Different Name' });

      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^sticker_\w+_\d+$/);
      expect(id2).toMatch(/^sticker_\w+_\d+$/);
    });

    it('should generate different IDs for same template at different times', async () => {
      const id1 = generateStickerId(mockTemplate);
      
      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const id2 = generateStickerId(mockTemplate);
      expect(id1).not.toBe(id2);
    });
  });

  describe('calculateMetadataHash', () => {
    it('should generate consistent hash for same metadata', () => {
      const hash1 = calculateMetadataHash(mockMetadata);
      const hash2 = calculateMetadataHash(mockMetadata);

      expect(hash1).toBe(hash2);
      expect(typeof hash1).toBe('string');
      expect(hash1.length).toBeGreaterThan(0);
    });

    it('should generate different hashes for different metadata', () => {
      const hash1 = calculateMetadataHash(mockMetadata);
      const hash2 = calculateMetadataHash({
        ...mockMetadata,
        name: 'Different Name',
      });

      expect(hash1).not.toBe(hash2);
    });

    it('should be order-independent for object properties', () => {
      const metadata1 = { name: 'Test', description: 'Desc', image: 'url' } as MetaplexMetadata;
      const metadata2 = { description: 'Desc', image: 'url', name: 'Test' } as MetaplexMetadata;

      const hash1 = calculateMetadataHash(metadata1);
      const hash2 = calculateMetadataHash(metadata2);

      expect(hash1).toBe(hash2);
    });
  });

  describe('compressMetadata and decompressMetadata', () => {
    it('should compress and decompress metadata correctly', () => {
      const compressed = compressMetadata(mockMetadata);
      const decompressed = decompressMetadata(compressed);

      expect(decompressed).toEqual(mockMetadata);
    });

    it('should throw error for invalid compressed data', () => {
      expect(() => decompressMetadata('invalid-json')).toThrow('Failed to decompress metadata');
    });

    it('should throw error for invalid metadata after decompression', () => {
      const invalidCompressed = JSON.stringify({ name: '', description: '' });
      expect(() => decompressMetadata(invalidCompressed)).toThrow('Invalid metadata');
    });

    it('should handle compression errors', () => {
      const circularRef: any = {};
      circularRef.self = circularRef;

      expect(() => compressMetadata(circularRef as MetaplexMetadata)).toThrow('Failed to compress metadata');
    });
  });
});