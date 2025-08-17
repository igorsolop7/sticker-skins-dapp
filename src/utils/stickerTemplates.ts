import { StickerTemplate, PackConfig, RarityWeight, RarityType, StickerAttribute } from '@/types';
import { PACK_CONFIG, RARITY_LEVELS, DEFAULT_RARITY_WEIGHTS } from './constants';
import { generateStickerId } from './metadata';

// Template configuration interfaces
export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  rarity: RarityType;
  attributes: StickerAttribute[];
  tags?: string[];
  category?: string;
  series?: string;
}

export interface PackTemplateConfig {
  packId: string;
  name: string;
  description: string;
  templates: TemplateConfig[];
  rarityWeights: RarityWeight[];
  price: number;
  maxSupply?: number;
  isActive: boolean;
}

export interface CollectionConfig {
  id: string;
  name: string;
  description: string;
  packs: PackTemplateConfig[];
  totalTemplates: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Sticker template configuration manager
 */
export class StickerTemplateManager {
  private templates = new Map<string, StickerTemplate>();
  private packs = new Map<string, PackConfig>();
  private collections = new Map<string, CollectionConfig>();

  constructor() {
    this.initializeDefaultTemplates();
  }

  /**
   * Create a new sticker template
   */
  createTemplate(config: TemplateConfig): StickerTemplate {
    const template: StickerTemplate = {
      id: config.id || generateStickerId({ 
        name: config.name, 
        description: config.description,
        imageUrl: config.imageUrl,
        rarity: config.rarity,
        attributes: config.attributes
      } as StickerTemplate),
      name: config.name,
      description: config.description,
      imageUrl: config.imageUrl,
      rarity: config.rarity,
      attributes: [...config.attributes],
    };

    // Add metadata attributes
    if (config.tags) {
      template.attributes.push({
        trait_type: 'Tags',
        value: config.tags.join(', '),
      });
    }

    if (config.category) {
      template.attributes.push({
        trait_type: 'Category',
        value: config.category,
      });
    }

    if (config.series) {
      template.attributes.push({
        trait_type: 'Series',
        value: config.series,
      });
    }

    this.templates.set(template.id, template);
    return template;
  }

  /**
   * Get a template by ID
   */
  getTemplate(id: string): StickerTemplate | undefined {
    return this.templates.get(id);
  }

  /**
   * Get all templates
   */
  getAllTemplates(): StickerTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by rarity
   */
  getTemplatesByRarity(rarity: RarityType): StickerTemplate[] {
    return this.getAllTemplates().filter(template => template.rarity === rarity);
  }

  /**
   * Get templates by attribute
   */
  getTemplatesByAttribute(traitType: string, value: string | number): StickerTemplate[] {
    return this.getAllTemplates().filter(template =>
      template.attributes.some(attr => 
        attr.trait_type === traitType && attr.value === value
      )
    );
  }

  /**
   * Create a pack configuration
   */
  createPack(config: PackTemplateConfig): PackConfig {
    const templates = config.templates.map(templateConfig => 
      this.createTemplate(templateConfig)
    );

    const pack: PackConfig = {
      id: config.packId,
      name: config.name,
      description: config.description,
      stickerPool: templates,
      rarityWeights: config.rarityWeights,
      price: config.price,
      maxSupply: config.maxSupply,
    };

    this.packs.set(pack.id, pack);
    return pack;
  }

  /**
   * Get a pack by ID
   */
  getPack(id: string): PackConfig | undefined {
    return this.packs.get(id);
  }

  /**
   * Get all packs
   */
  getAllPacks(): PackConfig[] {
    return Array.from(this.packs.values());
  }

  /**
   * Select a random template from a pack based on rarity weights
   */
  selectRandomTemplate(packId: string): StickerTemplate | null {
    const pack = this.getPack(packId);
    if (!pack) return null;

    // Calculate total weight
    const totalWeight = pack.rarityWeights.reduce((sum, weight) => sum + weight.weight, 0);
    const random = Math.random() * totalWeight;

    // Find the selected rarity
    let currentWeight = 0;
    let selectedRarity: RarityType = 'common';

    for (const weight of pack.rarityWeights) {
      currentWeight += weight.weight;
      if (random <= currentWeight) {
        selectedRarity = weight.rarity;
        break;
      }
    }

    // Get templates of the selected rarity from the pack
    const availableTemplates = pack.stickerPool.filter(
      template => template.rarity === selectedRarity
    );

    if (availableTemplates.length === 0) {
      // Fallback to any template if no templates of selected rarity
      return pack.stickerPool[Math.floor(Math.random() * pack.stickerPool.length)];
    }

    return availableTemplates[Math.floor(Math.random() * availableTemplates.length)];
  }

  /**
   * Validate pack configuration
   */
  validatePack(config: PackTemplateConfig): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Basic validation
    if (!config.packId || config.packId.trim().length === 0) {
      errors.push('Pack ID is required');
    }

    if (!config.name || config.name.trim().length === 0) {
      errors.push('Pack name is required');
    }

    if (!config.description || config.description.trim().length === 0) {
      errors.push('Pack description is required');
    }

    if (config.price < 0) {
      errors.push('Pack price must be non-negative');
    }

    if (config.templates.length === 0) {
      errors.push('Pack must contain at least one template');
    }

    // Validate rarity weights
    const totalWeight = config.rarityWeights.reduce((sum, weight) => sum + weight.weight, 0);
    if (totalWeight <= 0) {
      errors.push('Total rarity weights must be greater than 0');
    }

    // Check if all rarities in weights exist in templates
    const templateRarities = new Set(config.templates.map(t => t.rarity));
    const weightRarities = new Set(config.rarityWeights.map(w => w.rarity));

    for (const rarity of weightRarities) {
      if (!templateRarities.has(rarity)) {
        errors.push(`Rarity weight defined for '${rarity}' but no templates of this rarity exist`);
      }
    }

    // Validate individual templates
    config.templates.forEach((template, index) => {
      if (!template.name || template.name.trim().length === 0) {
        errors.push(`Template ${index + 1}: Name is required`);
      }

      if (!template.imageUrl || !this.isValidUrl(template.imageUrl)) {
        errors.push(`Template ${index + 1}: Valid image URL is required`);
      }

      if (!RARITY_LEVELS.includes(template.rarity)) {
        errors.push(`Template ${index + 1}: Invalid rarity '${template.rarity}'`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get pack statistics
   */
  getPackStats(packId: string): {
    totalTemplates: number;
    rarityDistribution: Record<RarityType, number>;
    averageRarity: number;
  } | null {
    const pack = this.getPack(packId);
    if (!pack) return null;

    const rarityDistribution: Record<RarityType, number> = {
      common: 0,
      rare: 0,
      legendary: 0,
    };

    pack.stickerPool.forEach(template => {
      rarityDistribution[template.rarity]++;
    });

    // Calculate average rarity (common=1, rare=2, legendary=3)
    const rarityValues = { common: 1, rare: 2, legendary: 3 };
    const totalValue = pack.stickerPool.reduce(
      (sum, template) => sum + rarityValues[template.rarity], 0
    );
    const averageRarity = totalValue / pack.stickerPool.length;

    return {
      totalTemplates: pack.stickerPool.length,
      rarityDistribution,
      averageRarity,
    };
  }

  /**
   * Export pack configuration to JSON
   */
  exportPack(packId: string): string | null {
    const pack = this.getPack(packId);
    if (!pack) return null;

    return JSON.stringify(pack, null, 2);
  }

  /**
   * Import pack configuration from JSON
   */
  importPack(jsonData: string): PackConfig {
    try {
      const packData = JSON.parse(jsonData);
      
      // Validate the imported data
      const validation = this.validatePack(packData);
      if (!validation.isValid) {
        throw new Error(`Invalid pack configuration: ${validation.errors.join(', ')}`);
      }

      return this.createPack(packData);
    } catch (error) {
      throw new Error(`Failed to import pack: ${error}`);
    }
  }

  /**
   * Clone a template with modifications
   */
  cloneTemplate(templateId: string, modifications: Partial<TemplateConfig>): StickerTemplate | null {
    const original = this.getTemplate(templateId);
    if (!original) return null;

    const config: TemplateConfig = {
      id: modifications.id || `${original.id}_clone_${Date.now()}`,
      name: modifications.name || `${original.name} (Copy)`,
      description: modifications.description || original.description,
      imageUrl: modifications.imageUrl || original.imageUrl,
      rarity: modifications.rarity || original.rarity,
      attributes: modifications.attributes || [...original.attributes],
    };

    return this.createTemplate(config);
  }

  // Private methods

  private initializeDefaultTemplates(): void {
    // Create default starter pack templates
    const starterTemplates: TemplateConfig[] = [
      {
        id: 'starter_001',
        name: 'Solana Rocket',
        description: 'A rocket ship representing Solana\'s speed',
        imageUrl: '/images/stickers/solana-rocket.png',
        rarity: 'common',
        attributes: [
          { trait_type: 'Theme', value: 'Space' },
          { trait_type: 'Color', value: 'Purple' },
        ],
        category: 'Blockchain',
        series: 'Genesis',
      },
      {
        id: 'starter_002',
        name: 'DeFi Gem',
        description: 'A sparkling gem representing DeFi value',
        imageUrl: '/images/stickers/defi-gem.png',
        rarity: 'rare',
        attributes: [
          { trait_type: 'Theme', value: 'Finance' },
          { trait_type: 'Color', value: 'Blue' },
        ],
        category: 'DeFi',
        series: 'Genesis',
      },
      {
        id: 'starter_003',
        name: 'NFT Crown',
        description: 'A golden crown for NFT royalty',
        imageUrl: '/images/stickers/nft-crown.png',
        rarity: 'legendary',
        attributes: [
          { trait_type: 'Theme', value: 'Royalty' },
          { trait_type: 'Color', value: 'Gold' },
        ],
        category: 'NFT',
        series: 'Genesis',
      },
    ];

    // Create starter pack
    this.createPack({
      packId: 'starter',
      name: 'Starter Pack',
      description: 'Perfect for beginners to start their collection',
      templates: starterTemplates,
      rarityWeights: PACK_CONFIG.starter.rarityWeights,
      price: 0.01,
      isActive: true,
    });
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

// Global template manager instance
let globalTemplateManager: StickerTemplateManager | null = null;

/**
 * Get the global template manager instance
 */
export function getTemplateManager(): StickerTemplateManager {
  if (!globalTemplateManager) {
    globalTemplateManager = new StickerTemplateManager();
  }
  return globalTemplateManager;
}

/**
 * Create a new sticker template
 */
export function createStickerTemplate(config: TemplateConfig): StickerTemplate {
  const manager = getTemplateManager();
  return manager.createTemplate(config);
}

/**
 * Get a template by ID
 */
export function getStickerTemplate(id: string): StickerTemplate | undefined {
  const manager = getTemplateManager();
  return manager.getTemplate(id);
}

/**
 * Create a new pack configuration
 */
export function createPackConfig(config: PackTemplateConfig): PackConfig {
  const manager = getTemplateManager();
  return manager.createPack(config);
}

/**
 * Select a random template from a pack
 */
export function selectRandomStickerTemplate(packId: string): StickerTemplate | null {
  const manager = getTemplateManager();
  return manager.selectRandomTemplate(packId);
}

/**
 * Validate a pack configuration
 */
export function validatePackConfig(config: PackTemplateConfig): { isValid: boolean; errors: string[] } {
  const manager = getTemplateManager();
  return manager.validatePack(config);
}

/**
 * Get all available packs
 */
export function getAllPackConfigs(): PackConfig[] {
  const manager = getTemplateManager();
  return manager.getAllPacks();
}

/**
 * Get pack statistics
 */
export function getPackStatistics(packId: string) {
  const manager = getTemplateManager();
  return manager.getPackStats(packId);
}