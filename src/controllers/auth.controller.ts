import { Request, Response } from 'express';
import { User } from '../models';
import { generateToken } from '../utils/jwt';

/**
 * Controlador de autenticación
 */
export class AuthController {
  /**
   * Registrar un nuevo usuario
   * POST /api/v1/auth/register
   */
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, name, role } = req.body;

      // Validar datos requeridos
      if (!email || !password || !name) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Email, password, and name are required',
            code: 'MISSING_FIELDS',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Validar longitud de contraseña
      if (password.length < 6) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Password must be at least 6 characters long',
            code: 'INVALID_PASSWORD',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verificar si el email ya existe
      const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
      if (existingUser) {
        res.status(409).json({
          success: false,
          error: {
            message: 'Email already registered',
            code: 'EMAIL_EXISTS',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Crear usuario
      const user = await User.create({
        email: email.toLowerCase(),
        password,
        name,
        role: role || 'estudiante',
      });

      // Generar token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Retornar usuario sin contraseña
      const userResponse = user.toSafeObject();

      res.status(201).json({
        success: true,
        data: {
          user: userResponse,
          token,
        },
        message: 'User registered successfully',
      });
    } catch (error) {
      console.error('Error in register:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error registering user',
          code: 'REGISTRATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Iniciar sesión
   * POST /api/v1/auth/login
   */
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Validar datos requeridos
      if (!email || !password) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Email and password are required',
            code: 'MISSING_CREDENTIALS',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Buscar usuario
      const user = await User.findOne({ where: { email: email.toLowerCase() } });
      if (!user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verificar contraseña
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Generar token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Retornar usuario sin contraseña
      const userResponse = user.toSafeObject();

      res.status(200).json({
        success: true,
        data: {
          user: userResponse,
          token,
        },
        message: 'Login successful',
      });
    } catch (error) {
      console.error('Error in login:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error logging in',
          code: 'LOGIN_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Obtener perfil del usuario autenticado
   * GET /api/v1/auth/profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Not authenticated',
            code: 'NOT_AUTHENTICATED',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Buscar usuario
      const user = await User.findByPk(req.user.id);
      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            message: 'User not found',
            code: 'USER_NOT_FOUND',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Retornar usuario sin contraseña
      const userResponse = user.toSafeObject();

      res.status(200).json({
        success: true,
        data: userResponse,
      });
    } catch (error) {
      console.error('Error in getProfile:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error fetching profile',
          code: 'PROFILE_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Actualizar perfil del usuario autenticado
   * PUT /api/v1/auth/profile
   */
  static async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Not authenticated',
            code: 'NOT_AUTHENTICATED',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      const { name, email, password } = req.body;

      // Buscar usuario
      const user = await User.findByPk(req.user.id);
      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            message: 'User not found',
            code: 'USER_NOT_FOUND',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Actualizar campos proporcionados
      if (name) user.name = name;
      if (email) user.email = email.toLowerCase();
      if (password) {
        if (password.length < 6) {
          res.status(400).json({
            success: false,
            error: {
              message: 'Password must be at least 6 characters long',
              code: 'INVALID_PASSWORD',
              timestamp: new Date().toISOString(),
            },
          });
          return;
        }
        user.password = password;
      }

      await user.save();

      // Retornar usuario sin contraseña
      const userResponse = user.toSafeObject();

      res.status(200).json({
        success: true,
        data: userResponse,
        message: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Error in updateProfile:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error updating profile',
          code: 'UPDATE_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}
