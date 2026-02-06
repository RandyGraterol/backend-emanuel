/**
 * Unit Tests for File Scanner Module
 */

import {
  scanDirectory,
  readFile,
  extractImports,
  extractExports,
  fileExists,
  getCodeFiles,
  getTestFiles,
} from './fileScanner';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('FileScanner', () => {
  describe('extractImports', () => {
    it('should extract ES6 imports', () => {
      const content = `
        import { something } from 'module1';
        import defaultExport from 'module2';
        import * as namespace from 'module3';
      `;

      const imports = extractImports(content);

      expect(imports).toContain('module1');
      expect(imports).toContain('module2');
      expect(imports).toContain('module3');
      expect(imports).toHaveLength(3);
    });

    it('should extract CommonJS requires', () => {
      const content = `
        const module1 = require('module1');
        const { something } = require('module2');
      `;

      const imports = extractImports(content);

      expect(imports).toContain('module1');
      expect(imports).toContain('module2');
      expect(imports).toHaveLength(2);
    });

    it('should extract both ES6 and CommonJS imports', () => {
      const content = `
        import { x } from 'es6-module';
        const y = require('commonjs-module');
      `;

      const imports = extractImports(content);

      expect(imports).toContain('es6-module');
      expect(imports).toContain('commonjs-module');
      expect(imports).toHaveLength(2);
    });

    it('should return empty array for content without imports', () => {
      const content = `
        const x = 5;
        function test() {}
      `;

      const imports = extractImports(content);

      expect(imports).toEqual([]);
    });

    it('should handle relative imports', () => {
      const content = `
        import { something } from './relative';
        import { other } from '../parent';
      `;

      const imports = extractImports(content);

      expect(imports).toContain('./relative');
      expect(imports).toContain('../parent');
    });
  });

  describe('extractExports', () => {
    it('should extract named exports', () => {
      const content = `
        export { foo, bar };
        export const baz = 123;
      `;

      const exports = extractExports(content);

      expect(exports).toContain('foo');
      expect(exports).toContain('bar');
      expect(exports).toContain('baz');
    });

    it('should extract function exports', () => {
      const content = `
        export function myFunction() {}
        export async function asyncFunction() {}
      `;

      const exports = extractExports(content);

      expect(exports).toContain('myFunction');
      expect(exports).toContain('asyncFunction');
    });

    it('should extract class exports', () => {
      const content = `
        export class MyClass {}
        export class AnotherClass extends Base {}
      `;

      const exports = extractExports(content);

      expect(exports).toContain('MyClass');
      expect(exports).toContain('AnotherClass');
    });

    it('should extract default export', () => {
      const content = `
        export default function() {}
      `;

      const exports = extractExports(content);

      expect(exports).toContain('default');
    });

    it('should extract CommonJS module.exports', () => {
      const content = `
        module.exports = { something: true };
      `;

      const exports = extractExports(content);

      expect(exports).toContain('default');
    });

    it('should extract variable exports', () => {
      const content = `
        export const x = 1;
        export let y = 2;
        export var z = 3;
      `;

      const exports = extractExports(content);

      expect(exports).toContain('x');
      expect(exports).toContain('y');
      expect(exports).toContain('z');
    });

    it('should handle exports with aliases', () => {
      const content = `
        export { foo as bar, baz };
      `;

      const exports = extractExports(content);

      expect(exports).toContain('foo');
      expect(exports).toContain('baz');
    });

    it('should return empty array for content without exports', () => {
      const content = `
        const x = 5;
        function test() {}
      `;

      const exports = extractExports(content);

      expect(exports).toEqual([]);
    });
  });

  describe('readFile', () => {
    it('should read file content', async () => {
      // Create a temporary test file
      const testFilePath = path.join(__dirname, 'test-temp-file.txt');
      const testContent = 'Hello, World!';

      await fs.writeFile(testFilePath, testContent);

      const content = await readFile(testFilePath);

      expect(content).toBe(testContent);

      // Cleanup
      await fs.unlink(testFilePath);
    });

    it('should return empty string for non-existent file', async () => {
      const content = await readFile('/non/existent/file.txt');

      expect(content).toBe('');
    });
  });

  describe('fileExists', () => {
    it('should return true for existing file', async () => {
      // Create a temporary test file
      const testFilePath = path.join(__dirname, 'test-exists-file.txt');

      await fs.writeFile(testFilePath, 'test');

      const exists = await fileExists(testFilePath);

      expect(exists).toBe(true);

      // Cleanup
      await fs.unlink(testFilePath);
    });

    it('should return false for non-existent file', async () => {
      const exists = await fileExists('/non/existent/file.txt');

      expect(exists).toBe(false);
    });
  });

  describe('scanDirectory', () => {
    const testDir = path.join(__dirname, 'test-scan-dir');

    beforeAll(async () => {
      // Create test directory structure
      await fs.mkdir(testDir, { recursive: true });
      await fs.mkdir(path.join(testDir, 'subdir'), { recursive: true });
      await fs.writeFile(path.join(testDir, 'file1.ts'), 'content1');
      await fs.writeFile(path.join(testDir, 'file2.js'), 'content2');
      await fs.writeFile(path.join(testDir, 'subdir', 'file3.ts'), 'content3');
      await fs.writeFile(path.join(testDir, 'readme.md'), 'readme');
    });

    afterAll(async () => {
      // Cleanup test directory
      await fs.rm(testDir, { recursive: true, force: true });
    });

    it('should scan directory recursively', async () => {
      const files = await scanDirectory(testDir);

      expect(files.length).toBeGreaterThan(0);
      expect(files.some((f) => f.includes('file1.ts'))).toBe(true);
      expect(files.some((f) => f.includes('file2.js'))).toBe(true);
      expect(files.some((f) => f.includes('file3.ts'))).toBe(true);
    });

    it('should filter files by pattern', async () => {
      const pattern = /\.ts$/;
      const files = await scanDirectory(testDir, pattern);

      expect(files.every((f) => f.endsWith('.ts'))).toBe(true);
      expect(files.some((f) => f.includes('file1.ts'))).toBe(true);
      expect(files.some((f) => f.includes('file3.ts'))).toBe(true);
      expect(files.some((f) => f.includes('file2.js'))).toBe(false);
    });

    it('should return empty array for non-existent directory', async () => {
      const files = await scanDirectory('/non/existent/directory');

      expect(files).toEqual([]);
    });
  });

  describe('getCodeFiles', () => {
    const testDir = path.join(__dirname, 'test-code-files');

    beforeAll(async () => {
      await fs.mkdir(testDir, { recursive: true });
      await fs.writeFile(path.join(testDir, 'file.ts'), 'ts');
      await fs.writeFile(path.join(testDir, 'file.tsx'), 'tsx');
      await fs.writeFile(path.join(testDir, 'file.js'), 'js');
      await fs.writeFile(path.join(testDir, 'file.jsx'), 'jsx');
      await fs.writeFile(path.join(testDir, 'readme.md'), 'md');
    });

    afterAll(async () => {
      await fs.rm(testDir, { recursive: true, force: true });
    });

    it('should get only code files', async () => {
      const files = await getCodeFiles(testDir);

      expect(files.length).toBe(4);
      expect(files.some((f) => f.endsWith('.ts'))).toBe(true);
      expect(files.some((f) => f.endsWith('.tsx'))).toBe(true);
      expect(files.some((f) => f.endsWith('.js'))).toBe(true);
      expect(files.some((f) => f.endsWith('.jsx'))).toBe(true);
      expect(files.some((f) => f.endsWith('.md'))).toBe(false);
    });
  });

  describe('getTestFiles', () => {
    const testDir = path.join(__dirname, 'test-test-files');

    beforeAll(async () => {
      await fs.mkdir(testDir, { recursive: true });
      await fs.writeFile(path.join(testDir, 'file.test.ts'), 'test');
      await fs.writeFile(path.join(testDir, 'file.spec.ts'), 'spec');
      await fs.writeFile(path.join(testDir, 'file.ts'), 'regular');
    });

    afterAll(async () => {
      await fs.rm(testDir, { recursive: true, force: true });
    });

    it('should get only test files', async () => {
      const files = await getTestFiles(testDir);

      expect(files.length).toBe(2);
      expect(files.some((f) => f.includes('.test.'))).toBe(true);
      expect(files.some((f) => f.includes('.spec.'))).toBe(true);
      expect(files.some((f) => f.endsWith('file.ts'))).toBe(false);
    });
  });
});
