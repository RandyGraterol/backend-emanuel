import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

/**
 * POST /api/v1/auth/register
 * Registrar un nuevo usuario
 */
router.post('/register', AuthController.register);

/**
 * POST /api/v1/auth/login
 * Iniciar sesión
 */
router.post('/login', AuthController.login);

/**
 * GET /api/v1/auth/profile
 * Obtener perfil del usuario autenticado
 */
router.get('/profile', authenticate, AuthController.getProfile);

/**
 * PUT /api/v1/auth/profile
 * Actualizar perfil del usuario autenticado
 */
router.put('/profile', authenticate, AuthController.updateProfile);

export default router;
