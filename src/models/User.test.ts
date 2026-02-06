import * as fc from 'fast-check';
import { sequelize } from '../config/database';
import User from './User';
import bcrypt from 'bcrypt';

describe('User Model', () => {
  // Configurar base de datos en memoria para tests
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await User.destroy({ where: {}, truncate: true });
  });

  /**
   * **Feature: backend-express-api, Property 1: Password hashing invariant**
   * 
   * For any user registration or password update, the password stored in the database
   * SHALL be a bcrypt hash, never plain text
   */
  test('Property 1: passwords are always hashed with bcrypt on creation', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          email: fc.emailAddress(),
          password: fc.string({ minLength: 6, maxLength: 50 }),
          name: fc.string({ minLength: 1, maxLength: 100 }),
          role: fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        }),
        async (userData) => {
          const user = await User.create(userData);
          const storedUser = await User.findByPk(user.id);

          // La contraseña almacenada NO debe ser igual a la original
          expect(storedUser!.password).not.toBe(userData.password);
          
          // Debe ser un hash bcrypt válido (empieza con $2a$, $2b$ o $2y$)
          expect(storedUser!.password).toMatch(/^\$2[aby]\$/);
          
          // Debe poder verificarse con bcrypt
          const isValid = await bcrypt.compare(userData.password, storedUser!.password);
          expect(isValid).toBe(true);
        }
      ),
      { numRuns: 20 } // Reducido para tests más rápidos con bcrypt
    );
  }, 30000); // 30 segundos de timeout

  test('Property 1: passwords are always hashed with bcrypt on update', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          email: fc.emailAddress(),
          password: fc.string({ minLength: 6, maxLength: 50 }),
          name: fc.string({ minLength: 1, maxLength: 100 }),
          role: fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        }),
        fc.string({ minLength: 6, maxLength: 50 }),
        async (userData, newPassword) => {
          // Crear usuario
          const user = await User.create(userData);
          const originalHash = user.password;

          // Actualizar contraseña
          await user.update({ password: newPassword });
          await user.reload();

          // La nueva contraseña debe estar hasheada
          expect(user.password).not.toBe(newPassword);
          expect(user.password).toMatch(/^\$2[aby]\$/);
          
          // El hash debe ser diferente al original (a menos que la contraseña sea la misma)
          if (newPassword !== userData.password) {
            expect(user.password).not.toBe(originalHash);
          }
          
          // Debe poder verificarse con bcrypt
          const isValid = await bcrypt.compare(newPassword, user.password);
          expect(isValid).toBe(true);
        }
      ),
      { numRuns: 20 } // Reducido para tests más rápidos con bcrypt
    );
  }, 30000); // 30 segundos de timeout

  test('Property 1: comparePassword method works correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          email: fc.emailAddress(),
          password: fc.string({ minLength: 6, maxLength: 50 }),
          name: fc.string({ minLength: 1, maxLength: 100 }),
          role: fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        }),
        async (userData) => {
          const user = await User.create(userData);

          // La contraseña correcta debe validarse
          const isCorrect = await user.comparePassword(userData.password);
          expect(isCorrect).toBe(true);

          // Una contraseña incorrecta no debe validarse
          const isIncorrect = await user.comparePassword(userData.password + 'wrong');
          expect(isIncorrect).toBe(false);
        }
      ),
      { numRuns: 20 } // Reducido para tests más rápidos con bcrypt
    );
  }, 30000); // 30 segundos de timeout

  test('Property 4: toSafeObject excludes password from response', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          email: fc.emailAddress(),
          password: fc.string({ minLength: 6, maxLength: 50 }),
          name: fc.string({ minLength: 1, maxLength: 100 }),
          role: fc.constantFrom('admin' as const, 'profesor' as const, 'estudiante' as const),
        }),
        async (userData) => {
          const user = await User.create(userData);
          const safeUser = user.toSafeObject();

          // El objeto seguro no debe contener la contraseña
          expect(safeUser).not.toHaveProperty('password');
          
          // Debe contener los demás campos
          expect(safeUser).toHaveProperty('id');
          expect(safeUser).toHaveProperty('email');
          expect(safeUser).toHaveProperty('name');
          expect(safeUser).toHaveProperty('role');
        }
      ),
      { numRuns: 20 } // Reducido para tests más rápidos con bcrypt
    );
  }, 30000); // 30 segundos de timeout
});
