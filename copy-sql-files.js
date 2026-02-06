/**
 * Script to copy SQL files from src to dist after TypeScript compilation
 */
const fs = require('fs');
const path = require('path');

function copyDirectory(src, dest) {
  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  // Read source directory
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.name.endsWith('.sql')) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied: ${entry.name}`);
    }
  }
}

// Copy SQL files from src/migrations to dist/migrations
const srcDir = path.join(__dirname, 'src', 'migrations');
const destDir = path.join(__dirname, 'dist', 'migrations');

console.log('Copying SQL files...');
copyDirectory(srcDir, destDir);
console.log('SQL files copied successfully!');
