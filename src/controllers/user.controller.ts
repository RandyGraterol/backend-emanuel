import { Request, Response } from 'express';
import { User } from '../models';
import bcrypt from 'bcrypt';
import { logger } from '../utils/logger';

const CONTROLLER = 'UserController';

/**
 * Obtener todos los usuarios (solo admin)
 */
export async function getAllUsers(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'getAllUsers', req.user?.id);
  
  try {
    const { role, search } = req.query;

    const where: any = {};
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });

    // Filtrar por búsqueda si se proporciona
    let filteredUsers = users;
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      filteredUsers = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
      );
    }

    logger.controller.success(CONTROLLER, 'getAllUsers', req.user?.id, { count: filteredUsers.length });

    res.json({
      success: true,
      data: filteredUsers,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getAllUsers', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching users',
        code: 'FETCH_USERS_ERROR',
      },
    });
  }
}

/**
 * Obtener un usuario por ID
 */
export async function getUserById(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'getUserById', req.user?.id, { targetUserId: id });
  
  try {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      logger.warn(`User not found: ${id}`, { controller: CONTROLLER, action: 'getUserById' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    logger.controller.success(CONTROLLER, 'getUserById', req.user?.id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getUserById', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching user',
        code: 'FETCH_USER_ERROR',
      },
    });
  }
}

/**
 * Crear un nuevo usuario (solo admin)
 */
export async function createUser(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'createUser', req.user?.id, { email: req.body.email, role: req.body.role });
  
  try {
    const { name, email, password, role } = req.body;

    // Validaciones
    if (!name || !email || !password || !role) {
      logger.warn('Missing required fields for user creation', { controller: CONTROLLER, action: 'createUser' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Missing required fields',
          code: 'MISSING_FIELDS',
        },
      });
      return;
    }

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      logger.warn(`Email already exists: ${email}`, { controller: CONTROLLER, action: 'createUser' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Email already exists',
          code: 'EMAIL_EXISTS',
        },
      });
      return;
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    // Retornar usuario sin contraseña
    const userWithoutPassword: any = user.toJSON();
    delete userWithoutPassword.password;

    logger.controller.success(CONTROLLER, 'createUser', req.user?.id, { newUserId: user.id, email });

    res.status(201).json({
      success: true,
      data: userWithoutPassword,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'createUser', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error creating user',
        code: 'CREATE_USER_ERROR',
      },
    });
  }
}

/**
 * Actualizar un usuario (solo admin o el mismo usuario)
 */
export async function updateUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'updateUser', req.user?.id, { targetUserId: id });
  
  try {
    const { name, email, role, password } = req.body;
    const currentUser = (req as any).user;

    // Verificar permisos: solo admin o el mismo usuario
    if (currentUser.role !== 'admin' && currentUser.id !== id) {
      logger.warn('Forbidden: User tried to update another user', { controller: CONTROLLER, action: 'updateUser', userId: currentUser.id });
      res.status(403).json({
        success: false,
        error: {
          message: 'Forbidden: You can only update your own profile',
          code: 'FORBIDDEN',
        },
      });
      return;
    }

    const user = await User.findByPk(id);

    if (!user) {
      logger.warn(`User not found: ${id}`, { controller: CONTROLLER, action: 'updateUser' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Si no es admin, no puede cambiar el rol
    if (currentUser.role !== 'admin' && role && role !== user.role) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Forbidden: Only admins can change roles',
          code: 'FORBIDDEN',
        },
      });
      return;
    }

    // Actualizar campos
    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role && currentUser.role === 'admin') updateData.role = role;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await user.update(updateData);

    // Retornar usuario sin contraseña
    const userWithoutPassword: any = user.toJSON();
    delete userWithoutPassword.password;

    logger.controller.success(CONTROLLER, 'updateUser', req.user?.id, { targetUserId: id });

    res.json({
      success: true,
      data: userWithoutPassword,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateUser', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating user',
        code: 'UPDATE_USER_ERROR',
      },
    });
  }
}

/**
 * Eliminar un usuario (solo admin)
 */
export async function deleteUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  logger.controller.request(CONTROLLER, 'deleteUser', req.user?.id, { targetUserId: id });
  
  try {
    const currentUser = (req as any).user;

    // No permitir que un admin se elimine a sí mismo
    if (currentUser.id === id) {
      logger.warn('Admin tried to delete themselves', { controller: CONTROLLER, action: 'deleteUser' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete your own account',
          code: 'CANNOT_DELETE_SELF',
        },
      });
      return;
    }

    const user = await User.findByPk(id);

    if (!user) {
      logger.warn(`User not found: ${id}`, { controller: CONTROLLER, action: 'deleteUser' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    await user.destroy();

    logger.controller.success(CONTROLLER, 'deleteUser', req.user?.id, { deletedUserId: id });

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'deleteUser', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error deleting user',
        code: 'DELETE_USER_ERROR',
      },
    });
  }
}

/**
 * Obtener estadísticas de usuarios (solo admin)
 */
export async function getUserStats(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'getUserStats', req.user?.id);
  
  try {
    const totalUsers = await User.count();
    const adminCount = await User.count({ where: { role: 'admin' } });
    const profesorCount = await User.count({ where: { role: 'profesor' } });
    const estudianteCount = await User.count({ where: { role: 'estudiante' } });

    logger.controller.success(CONTROLLER, 'getUserStats', req.user?.id, { total: totalUsers });

    res.json({
      success: true,
      data: {
        total: totalUsers,
        admin: adminCount,
        profesor: profesorCount,
        estudiante: estudianteCount,
      },
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getUserStats', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching user stats',
        code: 'FETCH_STATS_ERROR',
      },
    });
  }
}

/**
 * Obtener perfil del usuario actual
 */
export async function getProfile(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'getProfile', req.user?.id);
  
  try {
    const currentUser = (req as any).user;
    
    const user = await User.findByPk(currentUser.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      logger.warn(`User not found: ${currentUser.id}`, { controller: CONTROLLER, action: 'getProfile' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    logger.controller.success(CONTROLLER, 'getProfile', req.user?.id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'getProfile', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error fetching profile',
        code: 'FETCH_PROFILE_ERROR',
      },
    });
  }
}

/**
 * Actualizar perfil del usuario actual
 */
export async function updateProfile(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'updateProfile', req.user?.id);
  
  try {
    const { name } = req.body;
    const currentUser = (req as any).user;

    const user = await User.findByPk(currentUser.id);

    if (!user) {
      logger.warn(`User not found: ${currentUser.id}`, { controller: CONTROLLER, action: 'updateProfile' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Actualizar solo el nombre
    if (name) {
      await user.update({ name });
    }

    // Retornar usuario sin contraseña
    const userWithoutPassword: any = user.toJSON();
    delete userWithoutPassword.password;

    logger.controller.success(CONTROLLER, 'updateProfile', req.user?.id);

    res.json({
      success: true,
      data: userWithoutPassword,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'updateProfile', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating profile',
        code: 'UPDATE_PROFILE_ERROR',
      },
    });
  }
}

/**
 * Cambiar contraseña del usuario actual
 */
export async function changePassword(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'changePassword', req.user?.id);
  
  try {
    const { currentPassword, newPassword } = req.body;
    const currentUser = (req as any).user;

    // Validaciones
    if (!currentPassword || !newPassword) {
      logger.warn('Missing required fields for password change', { controller: CONTROLLER, action: 'changePassword' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Current password and new password are required',
          code: 'MISSING_FIELDS',
        },
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        error: {
          message: 'New password must be at least 6 characters',
          code: 'PASSWORD_TOO_SHORT',
        },
      });
      return;
    }

    const user = await User.findByPk(currentUser.id);

    if (!user) {
      logger.warn(`User not found: ${currentUser.id}`, { controller: CONTROLLER, action: 'changePassword' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Verificar contraseña actual
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      logger.warn('Invalid current password', { controller: CONTROLLER, action: 'changePassword', userId: currentUser.id });
      res.status(400).json({
        success: false,
        error: {
          message: 'Current password is incorrect',
          code: 'INVALID_PASSWORD',
        },
      });
      return;
    }

    // Actualizar contraseña (el hook beforeUpdate del modelo se encargará de hashearla)
    await user.update({ password: newPassword });

    logger.controller.success(CONTROLLER, 'changePassword', req.user?.id);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'changePassword', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error changing password',
        code: 'CHANGE_PASSWORD_ERROR',
      },
    });
  }
}

/**
 * Cambiar email del usuario actual
 */
export async function changeEmail(req: Request, res: Response): Promise<void> {
  logger.controller.request(CONTROLLER, 'changeEmail', req.user?.id);
  
  try {
    const { newEmail } = req.body;
    const currentUser = (req as any).user;

    // Validaciones
    if (!newEmail) {
      logger.warn('Missing required fields for email change', { controller: CONTROLLER, action: 'changeEmail' });
      res.status(400).json({
        success: false,
        error: {
          message: 'New email is required',
          code: 'MISSING_FIELDS',
        },
      });
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Invalid email format',
          code: 'INVALID_EMAIL',
        },
      });
      return;
    }

    const user = await User.findByPk(currentUser.id);

    if (!user) {
      logger.warn(`User not found: ${currentUser.id}`, { controller: CONTROLLER, action: 'changeEmail' });
      res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ where: { email: newEmail } });
    if (existingUser && existingUser.id !== user.id) {
      logger.warn(`Email already exists: ${newEmail}`, { controller: CONTROLLER, action: 'changeEmail' });
      res.status(400).json({
        success: false,
        error: {
          message: 'Email already exists',
          code: 'EMAIL_EXISTS',
        },
      });
      return;
    }

    // Actualizar email
    await user.update({ email: newEmail });

    // Retornar usuario sin contraseña
    const userWithoutPassword: any = user.toJSON();
    delete userWithoutPassword.password;

    logger.controller.success(CONTROLLER, 'changeEmail', req.user?.id, { newEmail });

    res.json({
      success: true,
      data: userWithoutPassword,
      message: 'Email changed successfully',
    });
  } catch (error) {
    logger.controller.error(CONTROLLER, 'changeEmail', error as Error, req.user?.id);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error changing email',
        code: 'CHANGE_EMAIL_ERROR',
      },
    });
  }
}
