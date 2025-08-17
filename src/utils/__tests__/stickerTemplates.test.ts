import { describe, it, expect, beforeEach } from 'vitest';
import {
  StickerTemplateManager,
  getTemplateManager,
  createStickerTemplate,
  getStickerTemplate,
  createPackConfig,
  selectRandomStickerTemplate,
  validatePackConfig,
  getAllPackConfigs,
  getPackStatistics,
  TemplateConfig,
  PackTemplateConfig,
} from '../stickerTemplates';
import { RarityType } from '@/types';

describe('Sticker Templates Utils', () => {
  let templateManager: StickerTemplateManager;
  let mockTemplateConfig: TemplateConfig;
  let mockPackConfig: PackTemplateConfig;

  beforeEach(() => {
    templateManager = new StickerTemplateManager();
    
    mockTemplateConfig = {
      id: 'test_template_001',
      name: 'Test Sticker',
      description: 'A test sticker for unit testing',
      imageUrl: 'https://example.com/test-sticker.png',
      rarity: 'common',
      attributes: [
        { trait_type: 'Color', value: 'Blue' },
        { trait_type: 'Theme', value: 'Test' },
      ],
      tags: ['test', 'unit'],
      category: 'Testing',
      series: 'Unit Tests',
    };

    mockPackConfig = {
      packId: 'test_pack',
      name: 'Test Pack',
      description: 'A test pack for unit testing',
      templates: [mockTemplateConfig],
      rarityWeights: [
        { rarity: 'common', weight: 100 }, // Only common since we only have common templates
      ],
      price: 0.01,
      maxSupply: 1000,
      isActive: true,
    };
  });

  describe('StickerTemplateManager', () => {
    describe('createTemplate', () => {
      it('should create template from config', () => {
        const template = templateManager.createTemplate(mockTemplateConfig);

        expect(template.id).toBe(mockTemplateConfig.id);
        expect(template.name).toBe(mockTemplateConfig.name);
        expect(template.description).toBe(mockTemplateConfig.description);
        expect(template.imageUrl).toBe(mockTemplateConfig.imageUrl);
        expect(template.rarity).toBe(mockTemplateConfig.rarity);
        expect(template.attributes).toHaveLength(5); // Original 2 + tags + category + series
      });

      it('should add metadata attributes from config', () => {
        const template = templateManager.createTemplate(mockTemplateConfig);

        const tagsAttr = template.attributes.find(attr => attr.trait_type === 'Tags');
        expect(tagsAttr?.value).toBe('test, unit');

        const categoryAttr = template.attributes.find(attr => attr.trait_type === 'Category');
        expect(categoryAttr?.value).toBe('Testing');

        const seriesAttr = template.attributes.find(attr => attr.trait_type === 'Series');
        expect(seriesAttr?.value).toBe('Unit Tests');
      });

      it('should generate ID if not provided', () => {
        const configWithoutId = { ...mockTemplateConfig };
        delete (configWithoutId as any).id;

        const template = templateManager.createTemplate(configWithoutId);
        expect(template.id).toBeDefined();
        expect(template.id).toMatch(/^sticker_\w+_\d+$/);
      });

      it('should handle config without optional fields', () => {
        const minimalConfig: TemplateConfig = {
          id: 'minimal_001',
          name: 'Minimal Sticker',
          description: 'A minimal sticker',
          imageUrl: 'https://example.com/minimal.png',
          rarity: 'rare',
          attributes: [],
        };

        const template = templateManager.createTemplate(minimalConfig);
        expect(template.attributes).toHaveLength(0); // No additional attributes added
      });
    });

    describe('getTemplate', () => {
      it('should retrieve template by ID', () => {
        const created = templateManager.createTemplate(mockTemplateConfig);
        const retrieved = templateManager.getTemplate(mockTemplateConfig.id);

        expect(retrieved).toEqual(created);
      });

      it('should return undefined for non-existent template', () => {
        const retrieved = templateManager.getTemplate('non_existent');
        expect(retrieved).toBeUndefined();
      });
    });

    describe('getAllTemplates', () => {
      it('should return all created templates', () => {
        const template1 = templateManager.createTemplate(mockTemplateConfig);
        const template2 = templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'test_template_002',
          name: 'Second Test Sticker',
        });

        const allTemplates = templateManager.getAllTemplates();
        expect(allTemplates).toHaveLength(5); // 3 default + 2 created
        expect(allTemplates).toContainEqual(template1);
        expect(allTemplates).toContainEqual(template2);
      });
    });

    describe('getTemplatesByRarity', () => {
      it('should filter templates by rarity', () => {
        templateManager.createTemplate(mockTemplateConfig); // common
        templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'rare_template',
          rarity: 'rare',
        });
        templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'legendary_template',
          rarity: 'legendary',
        });

        const commonTemplates = templateManager.getTemplatesByRarity('common');
        const rareTemplates = templateManager.getTemplatesByRarity('rare');
        const legendaryTemplates = templateManager.getTemplatesByRarity('legendary');

        expect(commonTemplates).toHaveLength(2); // 1 default + 1 created
        expect(rareTemplates).toHaveLength(2); // 1 default + 1 created
        expect(legendaryTemplates).toHaveLength(2); // 1 default + 1 created
      });
    });

    describe('getTemplatesByAttribute', () => {
      it('should filter templates by attribute', () => {
        // Use a unique attribute value to avoid conflicts with default templates
        templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'orange_template_1',
          attributes: [{ trait_type: 'Color', value: 'Orange' }],
        });
        templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'orange_template_2',
          attributes: [{ trait_type: 'Color', value: 'Orange' }],
        });
        templateManager.createTemplate({
          ...mockTemplateConfig,
          id: 'pink_template',
          attributes: [{ trait_type: 'Color', value: 'Pink' }],
        });

        const orangeTemplates = templateManager.getTemplatesByAttribute('Color', 'Orange');
        const pinkTemplates = templateManager.getTemplatesByAttribute('Color', 'Pink');

        expect(orangeTemplates).toHaveLength(2);
        expect(pinkTemplates).toHaveLength(1);
      });
    });

    describe('createPack', () => {
      it('should create pack from config', () => {
        const pack = templateManager.createPack(mockPackConfig);

        expect(pack.id).toBe(mockPackConfig.packId);
        expect(pack.name).toBe(mockPackConfig.name);
        expect(pack.description).toBe(mockPackConfig.description);
        expect(pack.price).toBe(mockPackConfig.price);
        expect(pack.maxSupply).toBe(mockPackConfig.maxSupply);
        expect(pack.stickerPool).toHaveLength(1);
        expect(pack.rarityWeights).toEqual(mockPackConfig.rarityWeights);
      });

      it('should create templates from template configs', () => {
        const pack = templateManager.createPack(mockPackConfig);
        const template = pack.stickerPool[0];

        expect(template.name).toBe(mockTemplateConfig.name);
        expect(template.rarity).toBe(mockTemplateConfig.rarity);
      });
    });

    describe('getPack', () => {
      it('should retrieve pack by ID', () => {
        const created = templateManager.createPack(mockPackConfig);
        const retrieved = templateManager.getPack(mockPackConfig.packId);

        expect(retrieved).toEqual(created);
      });

      it('should return undefined for non-existent pack', () => {
        const retrieved = templateManager.getPack('non_existent');
        expect(retrieved).toBeUndefined();
      });
    });

    describe('getAllPacks', () => {
      it('should return all created packs', () => {
        const pack1 = templateManager.createPack(mockPackConfig);
        const pack2 = templateManager.createPack({
          ...mockPackConfig,
          packId: 'test_pack_2',
          name: 'Second Test Pack',
        });

        const allPacks = templateManager.getAllPacks();
        expect(allPacks).toHaveLength(3); // 1 default + 2 created
        expect(allPacks).toContainEqual(pack1);
        expect(allPacks).toContainEqual(pack2);
      });
    });

    describe('selectRandomTemplate', () => {
      it('should select template based on rarity weights', () => {
        const packWithMultipleTemplates: PackTemplateConfig = {
          ...mockPackConfig,
          templates: [
            { ...mockTemplateConfig, id: 'common_1', rarity: 'common' },
            { ...mockTemplateConfig, id: 'common_2', rarity: 'common' },
            { ...mockTemplateConfig, id: 'rare_1', rarity: 'rare' },
            { ...mockTemplateConfig, id: 'legendary_1', rarity: 'legendary' },
          ],
          rarityWeights: [
            { rarity: 'common', weight: 100 }, // 100% chance for testing
            { rarity: 'rare', weight: 0 },
            { rarity: 'legendary', weight: 0 },
          ],
        };

        templateManager.createPack(packWithMultipleTemplates);
        
        // With 100% weight on common, should always select common
        for (let i = 0; i < 10; i++) {
          const selected = templateManager.selectRandomTemplate(packWithMultipleTemplates.packId);
          expect(selected?.rarity).toBe('common');
        }
      });

      it('should return null for non-existent pack', () => {
        const selected = templateManager.selectRandomTemplate('non_existent');
        expect(selected).toBeNull();
      });

      it('should fallback to any template if no templates of selected rarity', () => {
        const packWithMismatch: PackTemplateConfig = {
          ...mockPackConfig,
          templates: [
            { ...mockTemplateConfig, id: 'common_only', rarity: 'common' },
          ],
          rarityWeights: [
            { rarity: 'legendary', weight: 100 }, // No legendary templates exist
          ],
        };

        templateManager.createPack(packWithMismatch);
        const selected = templateManager.selectRandomTemplate(packWithMismatch.packId);
        
        expect(selected).not.toBeNull();
        expect(selected?.rarity).toBe('common'); // Fallback to available template
      });
    });

    describe('validatePack', () => {
      it('should validate correct pack config', () => {
        const result = templateManager.validatePack(mockPackConfig);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      it('should reject pack with missing required fields', () => {
        const invalidConfig = { ...mockPackConfig };
        delete (invalidConfig as any).packId;
        delete (invalidConfig as any).name;
        delete (invalidConfig as any).description;

        const result = templateManager.validatePack(invalidConfig);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Pack ID is required');
        expect(result.errors).toContain('Pack name is required');
        expect(result.errors).toContain('Pack description is required');
      });

      it('should reject pack with negative price', () => {
        const invalidConfig = { ...mockPackConfig, price: -1 };
        const result = templateManager.validatePack(invalidConfig);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Pack price must be non-negative');
      });

      it('should reject pack with no templates', () => {
        const invalidConfig = { ...mockPackConfig, templates: [] };
        const result = templateManager.validatePack(invalidConfig);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Pack must contain at least one template');
      });

      it('should reject pack with zero total weight', () => {
        const invalidConfig = {
          ...mockPackConfig,
          rarityWeights: [
            { rarity: 'common' as RarityType, weight: 0 },
            { rarity: 'rare' as RarityType, weight: 0 },
          ],
        };
        
        const result = templateManager.validatePack(invalidConfig);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Total rarity weights must be greater than 0');
      });

      it('should reject pack with rarity weights for non-existent templates', () => {
        const invalidConfig = {
          ...mockPackConfig,
          templates: [{ ...mockTemplateConfig, rarity: 'common' as RarityType }],
          rarityWeights: [
            { rarity: 'common' as RarityType, weight: 50 },
            { rarity: 'legendary' as RarityType, weight: 50 }, // No legendary templates
          ],
        };
        
        const result = templateManager.validatePack(invalidConfig);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain("Rarity weight defined for 'legendary' but no templates of this rarity exist");
      });

      it('should validate individual templates', () => {
        const invalidConfig = {
          ...mockPackConfig,
          templates: [
            { ...mockTemplateConfig, name: '' }, // Invalid name
            { ...mockTemplateConfig, id: 'template_2', imageUrl: 'not-a-url' }, // Invalid URL
            { ...mockTemplateConfig, id: 'template_3', rarity: 'invalid' as RarityType }, // Invalid rarity
          ],
        };
        
        const result = templateManager.validatePack(invalidConfig);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Template 1: Name is required');
        expect(result.errors).toContain('Template 2: Valid image URL is required');
        expect(result.errors).toContain("Template 3: Invalid rarity 'invalid'");
      });
    });

    describe('getPackStats', () => {
      it('should return pack statistics', () => {
        const packWithVariedRarities: PackTemplateConfig = {
          ...mockPackConfig,
          templates: [
            { ...mockTemplateConfig, id: 'common_1', rarity: 'common' },
            { ...mockTemplateConfig, id: 'common_2', rarity: 'common' },
            { ...mockTemplateConfig, id: 'rare_1', rarity: 'rare' },
            { ...mockTemplateConfig, id: 'legendary_1', rarity: 'legendary' },
          ],
        };

        templateManager.createPack(packWithVariedRarities);
        const stats = templateManager.getPackStats(packWithVariedRarities.packId);

        expect(stats).not.toBeNull();
        expect(stats!.totalTemplates).toBe(4);
        expect(stats!.rarityDistribution.common).toBe(2);
        expect(stats!.rarityDistribution.rare).toBe(1);
        expect(stats!.rarityDistribution.legendary).toBe(1);
        expect(stats!.averageRarity).toBe(1.75); // (1+1+2+3)/4 = 1.75
      });

      it('should return null for non-existent pack', () => {
        const stats = templateManager.getPackStats('non_existent');
        expect(stats).toBeNull();
      });
    });

    describe('exportPack', () => {
      it('should export pack as JSON string', () => {
        const pack = templateManager.createPack(mockPackConfig);
        const exported = templateManager.exportPack(mockPackConfig.packId);

        expect(exported).not.toBeNull();
        const parsed = JSON.parse(exported!);
        expect(parsed.id).toBe(pack.id);
        expect(parsed.name).toBe(pack.name);
      });

      it('should return null for non-existent pack', () => {
        const exported = templateManager.exportPack('non_existent');
        expect(exported).toBeNull();
      });
    });

    describe('importPack', () => {
      it('should import pack from JSON string', () => {
        const pack = templateManager.createPack(mockPackConfig);
        const exported = templateManager.exportPack(mockPackConfig.packId);
        
        // Create new manager to test import
        const newManager = new StickerTemplateManager();
        
        // Parse and modify the exported data to match PackTemplateConfig format
        const exportedData = JSON.parse(exported!);
        const packTemplateConfig: PackTemplateConfig = {
          packId: exportedData.id,
          name: exportedData.name,
          description: exportedData.description,
          templates: exportedData.stickerPool.map((template: any) => ({
            id: template.id,
            name: template.name,
            description: template.description,
            imageUrl: template.imageUrl,
            rarity: template.rarity,
            attributes: template.attributes,
          })),
          rarityWeights: exportedData.rarityWeights,
          price: exportedData.price,
          maxSupply: exportedData.maxSupply,
          isActive: true,
        };
        
        const imported = newManager.importPack(JSON.stringify(packTemplateConfig));

        expect(imported.id).toBe(pack.id);
        expect(imported.name).toBe(pack.name);
        expect(imported.stickerPool).toHaveLength(pack.stickerPool.length);
      });

      it('should throw error for invalid JSON', () => {
        expect(() => templateManager.importPack('invalid json')).toThrow('Failed to import pack');
      });

      it('should throw error for invalid pack configuration', () => {
        const invalidPackConfig = {
          packId: '',
          name: '',
          description: '',
          templates: [],
          rarityWeights: [],
          price: 0,
          isActive: true,
        };
        const invalidPackJson = JSON.stringify(invalidPackConfig);
        expect(() => templateManager.importPack(invalidPackJson)).toThrow('Invalid pack configuration');
      });
    });

    describe('cloneTemplate', () => {
      it('should clone template with modifications', () => {
        const original = templateManager.createTemplate(mockTemplateConfig);
        const cloned = templateManager.cloneTemplate(original.id, {
          name: 'Cloned Sticker',
          rarity: 'rare',
        });

        expect(cloned).not.toBeNull();
        expect(cloned!.name).toBe('Cloned Sticker');
        expect(cloned!.rarity).toBe('rare');
        expect(cloned!.description).toBe(original.description); // Unchanged
        expect(cloned!.id).not.toBe(original.id); // Different ID
      });

      it('should return null for non-existent template', () => {
        const cloned = templateManager.cloneTemplate('non_existent', {});
        expect(cloned).toBeNull();
      });

      it('should generate new ID and name by default', () => {
        const original = templateManager.createTemplate(mockTemplateConfig);
        const cloned = templateManager.cloneTemplate(original.id, {});

        expect(cloned).not.toBeNull();
        expect(cloned!.id).toContain('_clone_');
        expect(cloned!.name).toBe('Test Sticker (Copy)');
      });
    });
  });

  describe('Global functions', () => {
    describe('getTemplateManager', () => {
      it('should return singleton instance', () => {
        const manager1 = getTemplateManager();
        const manager2 = getTemplateManager();
        expect(manager1).toBe(manager2);
      });
    });

    describe('createStickerTemplate', () => {
      it('should create template using global manager', () => {
        const template = createStickerTemplate(mockTemplateConfig);
        expect(template.name).toBe(mockTemplateConfig.name);
      });
    });

    describe('getStickerTemplate', () => {
      it('should get template using global manager', () => {
        createStickerTemplate(mockTemplateConfig);
        const retrieved = getStickerTemplate(mockTemplateConfig.id);
        expect(retrieved?.name).toBe(mockTemplateConfig.name);
      });
    });

    describe('createPackConfig', () => {
      it('should create pack using global manager', () => {
        const pack = createPackConfig(mockPackConfig);
        expect(pack.name).toBe(mockPackConfig.name);
      });
    });

    describe('selectRandomStickerTemplate', () => {
      it('should select random template using global manager', () => {
        createPackConfig(mockPackConfig);
        const selected = selectRandomStickerTemplate(mockPackConfig.packId);
        expect(selected).not.toBeNull();
      });
    });

    describe('validatePackConfig', () => {
      it('should validate pack using global manager', () => {
        const result = validatePackConfig(mockPackConfig);
        expect(result.isValid).toBe(true);
      });
    });

    describe('getAllPackConfigs', () => {
      it('should get all packs using global manager', () => {
        const packs = getAllPackConfigs();
        expect(Array.isArray(packs)).toBe(true);
      });
    });

    describe('getPackStatistics', () => {
      it('should get pack stats using global manager', () => {
        createPackConfig(mockPackConfig);
        const stats = getPackStatistics(mockPackConfig.packId);
        expect(stats).not.toBeNull();
      });
    });
  });
});