import * as fc from 'fast-check';
import { Exercise } from '../../models';
import { sequelize } from '../../config/database';

/**
 * Property-Based Tests for Exercise System
 * Feature: platform-enhancements-phase-1
 */

// Helper to generate valid exercise data
const exerciseArbitrary = (difficulty?: 'easy' | 'medium' | 'advanced') => fc.record({
  title: fc.lorem({ maxCount: 5 }).map(s => s.substring(0, 100)),
  description: fc.lorem({ maxCount: 20 }).map(s => s.substring(0, 500)),
  type: fc.constantFrom('multiple_choice', 'true_false', 'fill_blank', 'numeric', 'equation', 'graph'),
  topic: fc.constantFrom('aritmetica', 'geometria', 'fracciones', 'medidas', 'numeracion', 'problemas'),
  difficulty: fc.constantFrom('basico', 'facil', 'intermedio'),
  difficulty_new: difficulty ? fc.constant(difficulty) : fc.constantFrom('easy', 'medium', 'advanced'),
  question: fc.lorem({ maxCount: 10 }).map(s => s.substring(0, 200)),
  correctAnswer: fc.lorem({ maxCount: 2 }).map(s => s.substring(0, 50)),
  explanation: fc.lorem({ maxCount: 10 }).map(s => s.substring(0, 200)),
  points: fc.integer({ min: 1, max: 10 }),
  createdBy: fc.constant('00000000-0000-0000-0000-000000000001'), // Use a fixed UUID to avoid FK issues
});

describe('Exercise Property-Based Tests', () => {
  beforeAll(async () => {
    // Disable foreign key checks for SQLite
    await sequelize.query('PRAGMA foreign_keys = OFF;');
    // Ensure Exercise table exists
    await Exercise.sync({ alter: true });
  });

  afterAll(async () => {
    // Re-enable foreign key checks
    await sequelize.query('PRAGMA foreign_keys = ON;');
    await sequelize.close();
  });

  afterEach(async () => {
    // Clean up exercises after each test
    await Exercise.destroy({ where: {}, force: true });
  });

  /**
   * Property 4: Difficulty filter correctness
   * **Validates: Requirements 2.3**
   * 
   * For any set of exercises and any difficulty filter selection,
   * all returned exercises should have the specified difficulty level.
   */
  describe('Property 4: Difficulty filter correctness', () => {
    it('should return only exercises matching the selected difficulty', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate an array of exercises with random difficulties
          fc.array(exerciseArbitrary(), { minLength: 5, maxLength: 15 }),
          // Select a difficulty to filter by
          fc.constantFrom('easy', 'medium', 'advanced'),
          async (exercisesData, filterDifficulty) => {
            // Clean up before test
            await Exercise.destroy({ where: {}, force: true });
            
            // Create exercises in the database
            const exercises = await Promise.all(
              exercisesData.map(data => Exercise.create(data))
            );

            // Filter exercises by difficulty_new
            const filtered = await Exercise.findAll({
              where: { difficulty_new: filterDifficulty },
            });

            // Property: All filtered exercises should have the specified difficulty
            const allMatch = filtered.every(ex => ex.difficulty_new === filterDifficulty);
            
            // Property: Filtered count should match expected count
            const expectedCount = exercises.filter(ex => ex.difficulty_new === filterDifficulty).length;
            const actualCount = filtered.length;

            // Debug logging if test fails
            if (!allMatch || actualCount !== expectedCount) {
              console.log('Test failed:', {
                filterDifficulty,
                expectedCount,
                actualCount,
                allMatch,
                createdExercises: exercises.map(e => ({ id: e.id, difficulty: e.difficulty_new })),
                filteredExercises: filtered.map(e => ({ id: e.id, difficulty: e.difficulty_new }))
              });
            }

            return allMatch && actualCount === expectedCount;
          }
        ),
        { numRuns: 30, timeout: 10000 } // Run 30 iterations with 10s timeout
      );
    }, 15000); // 15s Jest timeout

    it('should return empty array when no exercises match the difficulty', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate exercises with only 'easy' difficulty
          fc.array(exerciseArbitrary('easy'), { minLength: 1, maxLength: 10 }),
          async (exercisesData) => {
            // Create exercises with only 'easy' difficulty
            await Promise.all(
              exercisesData.map(data => Exercise.create(data))
            );

            // Try to filter by 'advanced' (which doesn't exist)
            const filtered = await Exercise.findAll({
              where: { difficulty_new: 'advanced' },
            });

            // Property: Should return empty array
            return filtered.length === 0;
          }
        ),
        { numRuns: 20 }
      );
    }, 10000); // 10s Jest timeout
  });

  /**
   * Property 3: Difficulty categorization completeness
   * **Validates: Requirements 2.1**
   * 
   * For any exercise in the database, the difficulty_new field
   * should be exactly one of: 'easy', 'medium', or 'advanced'.
   */
  describe('Property 3: Difficulty categorization completeness', () => {
    it('should only allow valid difficulty values', async () => {
      await fc.assert(
        fc.asyncProperty(
          exerciseArbitrary(),
          async (exerciseData) => {
            // Create exercise
            const exercise = await Exercise.create(exerciseData);

            // Property: difficulty_new must be one of the valid values
            const validDifficulties = ['easy', 'medium', 'advanced'];
            const isValid = exercise.difficulty_new === undefined || 
                           validDifficulties.includes(exercise.difficulty_new);

            return isValid;
          }
        ),
        { numRuns: 50 }
      );
    }, 10000); // 10s Jest timeout

    it('should reject invalid difficulty values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('invalid', 'hard', 'super-easy', 'wrong'),
          async (invalidDifficulty) => {
            const exerciseData: any = {
              title: 'Test Exercise',
              description: 'Test description',
              type: 'multiple_choice',
              topic: 'aritmetica',
              difficulty: 'basico',
              difficulty_new: invalidDifficulty,
              question: 'What is 2+2?',
              correctAnswer: '4',
              explanation: 'Simple addition',
              points: 5,
              createdBy: '00000000-0000-0000-0000-000000000001',
            };

            // Try to create exercise with invalid difficulty
            try {
              await Exercise.create(exerciseData);
              // If creation succeeds, the property fails
              return false;
            } catch (error) {
              // Property: Should throw validation error
              return true;
            }
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should retrieve all exercises with valid difficulty categorization', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(exerciseArbitrary(), { minLength: 1, maxLength: 10 }),
          async (exercisesData) => {
            // Create exercises
            await Promise.all(
              exercisesData.map(data => Exercise.create(data))
            );

            // Retrieve all exercises
            const allExercises = await Exercise.findAll();

            // Property: All exercises should have valid difficulty_new values
            const validDifficulties = ['easy', 'medium', 'advanced'];
            const allValid = allExercises.every(ex => 
              ex.difficulty_new === undefined || 
              ex.difficulty_new === null ||
              validDifficulties.includes(ex.difficulty_new)
            );

            return allValid;
          }
        ),
        { numRuns: 30 }
      );
    }, 10000); // 10s Jest timeout
  });
});
