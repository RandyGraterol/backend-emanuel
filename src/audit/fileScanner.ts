/**
 * File Scanner Module
 * 
 * Provides utilities for scanning directories, reading files, and extracting
 * imports/exports from TypeScript/JavaScript files.
 */

import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * Scan a directory recursively and return all file paths matching the pattern
 * 
 * @param dirPath - Directory path to scan
 * @param pattern - Optional regex pattern to filter files
 * @returns Array of file paths relative to the scanned directory
 */
export async function scanDirectory(
  dirPath: string,
  pattern?: RegExp
): Promise<string[]> {
  const results: string[] = [];

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        // Skip node_modules, dist, and hidden directories
        if (
          entry.name === 'node_modules' ||
          entry.name === 'dist' ||
          entry.name === '.git' ||
          entry.name.startsWith('.')
        ) {
          continue;
        }

        // Recursively scan subdirectories
        const subResults = await scanDirectory(fullPath, pattern);
        results.push(...subResults);
      } else if (entry.isFile()) {
        // Apply pattern filter if provided
        if (!pattern || pattern.test(fullPath)) {
          results.push(fullPath);
        }
      }
    }
  } catch (error) {
    // If directory doesn't exist or can't be read, return empty array
    console.warn(`Warning: Could not scan directory ${dirPath}:`, error);
    return [];
  }

  return results;
}

/**
 * Read file content
 * 
 * @param filePath - Path to the file
 * @returns File content as string
 */
export async function readFile(filePath: string): Promise<string> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.warn(`Warning: Could not read file ${filePath}:`, error);
    return '';
  }
}

/**
 * Extract import statements from file content
 * 
 * Supports:
 * - import { x } from 'module'
 * - import x from 'module'
 * - import * as x from 'module'
 * - const x = require('module')
 * 
 * @param content - File content
 * @returns Array of imported module names
 */
export function extractImports(content: string): string[] {
  const imports: string[] = [];

  // Match ES6 imports: import ... from 'module'
  const es6ImportRegex = /import\s+(?:[\w\s{},*]+\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;

  while ((match = es6ImportRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }

  // Match CommonJS requires: require('module')
  const requireRegex = /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

  while ((match = requireRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }

  return imports;
}

/**
 * Extract export statements from file content
 * 
 * Supports:
 * - export { x }
 * - export default x
 * - export const x = ...
 * - export function x() {}
 * - export class X {}
 * - module.exports = ...
 * 
 * @param content - File content
 * @returns Array of exported names
 */
export function extractExports(content: string): string[] {
  const exports: string[] = [];

  // Match named exports: export { x, y }
  const namedExportRegex = /export\s*{\s*([^}]+)\s*}/g;
  let match;

  while ((match = namedExportRegex.exec(content)) !== null) {
    const names = match[1]
      .split(',')
      .map((name) => name.trim().split(/\s+as\s+/)[0].trim())
      .filter((name) => name.length > 0);
    exports.push(...names);
  }

  // Match export const/let/var
  const exportVarRegex = /export\s+(?:const|let|var)\s+(\w+)/g;

  while ((match = exportVarRegex.exec(content)) !== null) {
    exports.push(match[1]);
  }

  // Match export function
  const exportFunctionRegex = /export\s+(?:async\s+)?function\s+(\w+)/g;

  while ((match = exportFunctionRegex.exec(content)) !== null) {
    exports.push(match[1]);
  }

  // Match export class
  const exportClassRegex = /export\s+class\s+(\w+)/g;

  while ((match = exportClassRegex.exec(content)) !== null) {
    exports.push(match[1]);
  }

  // Match export default (use 'default' as the name)
  if (/export\s+default\s+/.test(content)) {
    exports.push('default');
  }

  // Match CommonJS module.exports
  if (/module\.exports\s*=/.test(content)) {
    exports.push('default');
  }

  return exports;
}

/**
 * Check if a file exists
 * 
 * @param filePath - Path to check
 * @returns True if file exists, false otherwise
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get all TypeScript/JavaScript files in a directory
 * 
 * @param dirPath - Directory to scan
 * @returns Array of .ts, .tsx, .js, .jsx file paths
 */
export async function getCodeFiles(dirPath: string): Promise<string[]> {
  const pattern = /\.(ts|tsx|js|jsx)$/;
  return scanDirectory(dirPath, pattern);
}

/**
 * Get all test files in a directory
 * 
 * @param dirPath - Directory to scan
 * @returns Array of test file paths (.test.ts, .spec.ts, etc.)
 */
export async function getTestFiles(dirPath: string): Promise<string[]> {
  const pattern = /\.(test|spec)\.(ts|tsx|js|jsx)$/;
  return scanDirectory(dirPath, pattern);
}
