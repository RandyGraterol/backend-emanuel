import jwt from 'jsonwebtoken';
import { config } from '../config/environment';

export interface JwtPayload {
  id: string;
  email: string;
  role: 'admin' | 'profesor' | 'estudiante';
}

/**
 * Genera un token JWT para un usuario
 * @param payload Datos del usuario a incluir en el token
 * @returns Token JWT firmado
 */
export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });
}

/**
 * Verifica y decodifica un token JWT
 * @param token Token JWT a verificar
 * @returns Payload decodificado si el token es válido
 * @throws Error si el token es inválido o ha expirado
 */
export function verifyToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
}

/**
 * Decodifica un token sin verificar su firma (útil para debugging)
 * @param token Token JWT a decodificar
 * @returns Payload decodificado o null si el token es inválido
 */
export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
}
