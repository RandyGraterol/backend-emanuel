/**
 * Utility de logging para el backend
 * Proporciona logs estructurados y con colores para mejor legibilidad
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success';

interface LogOptions {
  controller?: string;
  action?: string;
  userId?: string;
  details?: Record<string, any>;
}

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  
  // Foreground colors
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
};

const levelColors: Record<LogLevel, string> = {
  info: colors.blue,
  warn: colors.yellow,
  error: colors.red,
  debug: colors.gray,
  success: colors.green,
};

const levelIcons: Record<LogLevel, string> = {
  info: 'ℹ️ ',
  warn: '⚠️ ',
  error: '❌',
  debug: '🔍',
  success: '✅',
};

function formatTimestamp(): string {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

function formatMessage(level: LogLevel, message: string, options?: LogOptions): string {
  const timestamp = `${colors.gray}[${formatTimestamp()}]${colors.reset}`;
  const levelStr = `${levelColors[level]}${levelIcons[level]} ${level.toUpperCase()}${colors.reset}`;
  
  let prefix = '';
  if (options?.controller) {
    prefix += `${colors.cyan}[${options.controller}]${colors.reset}`;
  }
  if (options?.action) {
    prefix += `${colors.magenta}[${options.action}]${colors.reset}`;
  }
  if (options?.userId) {
    prefix += `${colors.gray}(user:${options.userId.substring(0, 8)}...)${colors.reset}`;
  }
  
  let detailsStr = '';
  if (options?.details && Object.keys(options.details).length > 0) {
    detailsStr = `${colors.gray} ${JSON.stringify(options.details)}${colors.reset}`;
  }
  
  return `${timestamp} ${levelStr} ${prefix} ${message}${detailsStr}`;
}

export const logger = {
  info(message: string, options?: LogOptions): void {
    console.log(formatMessage('info', message, options));
  },
  
  warn(message: string, options?: LogOptions): void {
    console.warn(formatMessage('warn', message, options));
  },
  
  error(message: string, options?: LogOptions): void {
    console.error(formatMessage('error', message, options));
  },
  
  debug(message: string, options?: LogOptions): void {
    if (process.env.NODE_ENV === 'development' || process.env.DEBUG === 'true') {
      console.log(formatMessage('debug', message, options));
    }
  },
  
  success(message: string, options?: LogOptions): void {
    console.log(formatMessage('success', message, options));
  },
  
  // Métodos de conveniencia para controladores
  controller: {
    request(controller: string, action: string, userId?: string, details?: Record<string, any>): void {
      logger.info(`Request received`, { controller, action, userId, details });
    },
    
    success(controller: string, action: string, userId?: string, details?: Record<string, any>): void {
      logger.success(`Request completed`, { controller, action, userId, details });
    },
    
    error(controller: string, action: string, error: Error | string, userId?: string): void {
      const errorMessage = error instanceof Error ? error.message : error;
      logger.error(`Request failed: ${errorMessage}`, { controller, action, userId });
    },
  },
};

export default logger;
