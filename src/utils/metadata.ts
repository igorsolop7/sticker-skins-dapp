import { StickerNFT, StickerAttribute, StickerTemplate, RarityType } from '@/types';
import { PublicKey } from '@solana/web3.js';

// Metaplex NFT Metadata Standard interface
export interface MetaplexMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes: MetaplexAttribute[];
  properties: {
    files: MetaplexFile[];
    category: 'image';
    creators?: MetaplexCreator[];
  };
  collection?: {
    name: string;
    family: string;
  };
}

export interface MetaplexAttribute {
  trait_type: string;
  value: string | number;
}

export interface MetaplexFile {
  uri: string;
  type: string;
}

export interface MetaplexCreator {
  address: string;
  share: number;
  verified?: boolean;
}

/**
 * Generate Metaplex-compliant metadata for a sticker NFT
 */
export function generateStickerMetadata(
  template: StickerTemplate,
  options: {
    imageUri: string;
    collectionName?: string;
    collectionFamily?: string;
    creators?: MetaplexCreator[];
    externalUrl?: string;
  }
): MetaplexMetadata {
  const { imageUri, collectionName, collectionFamily, creators, externalUrl } = options;

  // Convert sticker attributes to Metaplex format
  const metaplexAttributes: MetaplexAttribute[] = template.attributes.map(attr => ({
    trait_type: attr.trait_type,
    value: attr.value,
  }));

  // Add rarity as an attribute
  metaplexAttributes.push({
    trait_type: 'Rarity',
    value: template.rarity,
  });

  // Add creation timestamp
  metaplexAttributes.push({
    trait_type: 'Created',
    value: new Date().toISOString(),
  });

  const metadata: MetaplexMetadata = {
    name: template.name,
    description: template.description,
    image: imageUri,
    external_url: externalUrl,
    attributes: metaplexAttributes,
    properties: {
      files: [
        {
          uri: imageUri,
          type: getImageMimeType(imageUri),
        },
      ],
      category: 'image',
      creators: creators,
    },
  };

  // Add collection info if provided
  if (collectionName && collectionFamily) {
    metadata.collection = {
      name: collectionName,
      family: collectionFamily,
    };
  }

  return metadata;
}

/**
 * Validate metadata against Metaplex standards
 */
export function validateMetadata(metadata: MetaplexMetadata): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Required fields validation
  if (!metadata.name || metadata.name.trim().length === 0) {
    errors.push('Name is required and cannot be empty');
  }

  if (!metadata.description || metadata.description.trim().length === 0) {
    errors.push('Description is required and cannot be empty');
  }

  if (!metadata.image || !isValidUri(metadata.image)) {
    errors.push('Image URI is required and must be a valid URL');
  }

  // Name length validation (Metaplex limit)
  if (metadata.name && metadata.name.length > 32) {
    errors.push('Name must be 32 characters or less');
  }

  // Description length validation
  if (metadata.description && metadata.description.length > 2000) {
    errors.push('Description must be 2000 characters or less');
  }

  // Properties validation
  if (!metadata.properties) {
    errors.push('Properties object is required');
  } else {
    if (!metadata.properties.files || metadata.properties.files.length === 0) {
      errors.push('At least one file must be specified in properties');
    }

    if (metadata.properties.category !== 'image') {
      errors.push('Category must be "image" for sticker NFTs');
    }

    // Validate creators if present
    if (metadata.properties.creators) {
      const totalShare = metadata.properties.creators.reduce((sum, creator) => sum + creator.share, 0);
      if (totalShare !== 100) {
        errors.push('Creator shares must sum to 100');
      }

      metadata.properties.creators.forEach((creator, index) => {
        if (!isValidPublicKey(creator.address)) {
          errors.push(`Creator ${index + 1} has invalid address`);
        }
        if (creator.share < 0 || creator.share > 100) {
          errors.push(`Creator ${index + 1} share must be between 0 and 100`);
        }
      });
    }
  }

  // Attributes validation
  if (metadata.attributes) {
    metadata.attributes.forEach((attr, index) => {
      if (!attr.trait_type || attr.trait_type.trim().length === 0) {
        errors.push(`Attribute ${index + 1} must have a trait_type`);
      }
      if (attr.value === undefined || attr.value === null) {
        errors.push(`Attribute ${index + 1} must have a value`);
      }
    });
  }

  // External URL validation if present
  if (metadata.external_url && !isValidUri(metadata.external_url)) {
    errors.push('External URL must be a valid URL if provided');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Create a sticker template from metadata
 */
export function createStickerTemplate(
  id: string,
  metadata: MetaplexMetadata,
  imageUrl: string
): StickerTemplate {
  // Extract rarity from attributes
  const rarityAttr = metadata.attributes.find(attr => attr.trait_type === 'Rarity');
  const rarity = (rarityAttr?.value as RarityType) || 'common';

  // Convert Metaplex attributes back to sticker attributes
  const attributes: StickerAttribute[] = metadata.attributes
    .filter(attr => attr.trait_type !== 'Rarity' && attr.trait_type !== 'Created')
    .map(attr => ({
      trait_type: attr.trait_type,
      value: attr.value,
    }));

  return {
    id,
    name: metadata.name,
    description: metadata.description,
    imageUrl,
    rarity,
    attributes,
  };
}

/**
 * Generate a unique sticker ID based on template and timestamp
 */
export function generateStickerId(template: StickerTemplate): string {
  const timestamp = Date.now();
  const templateHash = hashString(template.name + template.description);
  return `sticker_${templateHash}_${timestamp}`;
}

/**
 * Calculate metadata hash for integrity verification
 */
export function calculateMetadataHash(metadata: MetaplexMetadata): string {
  const metadataString = JSON.stringify(metadata, Object.keys(metadata).sort());
  return hashString(metadataString);
}

/**
 * Compress metadata for storage optimization
 */
export function compressMetadata(metadata: MetaplexMetadata): string {
  try {
    return JSON.stringify(metadata);
  } catch (error) {
    throw new Error(`Failed to compress metadata: ${error}`);
  }
}

/**
 * Decompress metadata from storage
 */
export function decompressMetadata(compressedData: string): MetaplexMetadata {
  try {
    const metadata = JSON.parse(compressedData);
    const validation = validateMetadata(metadata);
    
    if (!validation.isValid) {
      throw new Error(`Invalid metadata: ${validation.errors.join(', ')}`);
    }
    
    return metadata;
  } catch (error) {
    throw new Error(`Failed to decompress metadata: ${error}`);
  }
}

// Helper functions

function getImageMimeType(uri: string): string {
  const extension = uri.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    case 'webp':
      return 'image/webp';
    case 'svg':
      return 'image/svg+xml';
    default:
      return 'image/png'; // Default fallback
  }
}

function isValidUri(uri: string): boolean {
  try {
    new URL(uri);
    return true;
  } catch {
    return false;
  }
}

function isValidPublicKey(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

function hashString(str: string): string {
  let hash = 0;
  if (str.length === 0) return hash.toString();
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return Math.abs(hash).toString(36);
}