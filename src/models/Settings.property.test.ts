import * as fc from 'fast-check';
import { sequelize } from '../config/database';
import Settings from './Settings';

describe('Settings Model - Property-Based Tests', () => {
  // Configurar base de datos en memoria para tests
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await Settings.destroy({ where: {}, truncate: true });
  });

  /**
   * Feature: admin-reports-settings, Property 15: Settings Key Uniqueness
   * 
   * For any attempt to create a setting with a duplicate key, the database should
   * reject the operation with a unique constraint violation.
   * 
   * Validates: Requirements 11.2
   */
  test('Property 15: Settings key uniqueness constraint', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generar dos settings con la misma key pero diferentes valores
        fc.record({
          key: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
          value1: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          value2: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          type: fc.constantFrom('string' as const, 'number' as const, 'boolean' as const, 'json' as const),
          description1: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
          description2: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
          category: fc.constantFrom('general' as const, 'limits' as const, 'notifications' as const),
        }),
        async (data) => {
          // Crear el primer setting con la key
          const firstSetting = await Settings.create({
            key: data.key,
            value: data.value1,
            type: data.type,
            description: data.description1,
            category: data.category,
          });

          // Verificar que se creó correctamente
          expect(firstSetting.id).toBeDefined();
          expect(firstSetting.key).toBe(data.key);

          // Intentar crear un segundo setting con la misma key debe fallar
          await expect(
            Settings.create({
              key: data.key, // Misma key
              value: data.value2, // Diferente valor
              type: data.type,
              description: data.description2, // Diferente descripción
              category: data.category,
            })
          ).rejects.toThrow();

          // Verificar que solo existe un setting con esa key
          const allSettings = await Settings.findAll({ where: { key: data.key } });
          expect(allSettings).toHaveLength(1);
          expect(allSettings[0].id).toBe(firstSetting.id);
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Different keys should be allowed
   * 
   * For any two settings with different keys, both should be created successfully
   * and coexist in the database.
   */
  test('Property: Different keys are allowed', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generar dos settings con keys diferentes
        fc.tuple(
          fc.record({
            key: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
            value: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
            type: fc.constantFrom('string' as const, 'number' as const, 'boolean' as const, 'json' as const),
            description: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
            category: fc.constantFrom('general' as const, 'limits' as const, 'notifications' as const),
          }),
          fc.record({
            key: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
            value: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
            type: fc.constantFrom('string' as const, 'number' as const, 'boolean' as const, 'json' as const),
            description: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
            category: fc.constantFrom('general' as const, 'limits' as const, 'notifications' as const),
          })
        ).filter(([setting1, setting2]) => setting1.key !== setting2.key), // Asegurar que las keys son diferentes
        async ([setting1Data, setting2Data]) => {
          // Crear ambos settings
          const firstSetting = await Settings.create(setting1Data);
          const secondSetting = await Settings.create(setting2Data);

          // Ambos deben existir
          expect(firstSetting.id).toBeDefined();
          expect(secondSetting.id).toBeDefined();
          
          // Deben tener IDs diferentes
          expect(firstSetting.id).not.toBe(secondSetting.id);
          
          // Deben tener keys diferentes
          expect(firstSetting.key).not.toBe(secondSetting.key);

          // Verificar que ambos existen en la base de datos
          const allSettings = await Settings.findAll();
          expect(allSettings.length).toBeGreaterThanOrEqual(2);
          
          const keys = allSettings.map(s => s.key);
          expect(keys).toContain(setting1Data.key);
          expect(keys).toContain(setting2Data.key);
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property test: Key case sensitivity
   * 
   * Keys should be case-sensitive, meaning 'Platform.Name' and 'platform.name'
   * should be treated as different keys.
   */
  test('Property: Keys are case-sensitive', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          baseKey: fc.string({ minLength: 3, maxLength: 50 })
            .filter(s => s.trim().length > 0 && s.toLowerCase() !== s.toUpperCase()),
          value1: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          value2: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          type: fc.constantFrom('string' as const, 'number' as const, 'boolean' as const, 'json' as const),
          description1: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
          description2: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length >= 5),
          category: fc.constantFrom('general' as const, 'limits' as const, 'notifications' as const),
        }),
        async (data) => {
          const lowerKey = data.baseKey.toLowerCase();
          const upperKey = data.baseKey.toUpperCase();

          // Solo ejecutar el test si las keys son realmente diferentes
          if (lowerKey === upperKey) {
            return; // Skip this case
          }

          // Crear setting con key en minúsculas
          const lowerSetting = await Settings.create({
            key: lowerKey,
            value: data.value1,
            type: data.type,
            description: data.description1,
            category: data.category,
          });

          // Crear setting con key en mayúsculas (debería funcionar)
          const upperSetting = await Settings.create({
            key: upperKey,
            value: data.value2,
            type: data.type,
            description: data.description2,
            category: data.category,
          });

          // Ambos deben existir con IDs diferentes
          expect(lowerSetting.id).toBeDefined();
          expect(upperSetting.id).toBeDefined();
          expect(lowerSetting.id).not.toBe(upperSetting.id);

          // Verificar que ambos existen en la base de datos
          const allSettings = await Settings.findAll();
          const keys = allSettings.map(s => s.key);
          expect(keys).toContain(lowerKey);
          expect(keys).toContain(upperKey);
        }
      ),
      { numRuns: 30 }
    );
  });
});
