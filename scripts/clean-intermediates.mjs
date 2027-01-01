// Removes Gradle/CMake intermediates that native builds write inside
// node_modules/*/android/{build,.cxx}. They are fully regenerable, and
// they can reach ~18 GB. Run with: bun run clean
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const modulesDir = join(root, 'node_modules');
if (!existsSync(modulesDir)) {
  console.log('No node_modules to clean.');
  process.exit(0);
}

let removed = 0;
let freedDirs = 0;
for (const entry of readdirSync(modulesDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const sub of ['android/build', 'android/.cxx']) {
    const dir = join(modulesDir, entry.name, sub);
    if (existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
      freedDirs += 1;
    }
  }
}

console.log(`Removed ${freedDirs} intermediate directories.`);
