// Removes Gradle/CMake intermediates that native builds write inside
// node_modules/*/android/{build,.cxx}. They are fully regenerable, and
// they can reach ~18 GB. Run with: bun run clean
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function removeIntermediateDirs(root) {
  const modulesDir = join(root, 'node_modules');
  if (!existsSync(modulesDir)) return 0;
  let removed = 0;
  const stack = [modulesDir];
  while (stack.length) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const child = join(dir, entry.name);
      if (entry.name === 'android' && readdirSync(child).length) {
        for (const sub of ['build', '.cxx']) {
          const target = join(child, sub);
          if (existsSync(target)) {
            rmSync(target, { recursive: true, force: true });
            removed += 1;
          }
        }
      }
      if (entry.name !== 'build' && entry.name !== '.cxx') stack.push(child);
    }
  }
  return removed;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const count = removeIntermediateDirs(process.cwd());
  console.log(count ? `Removed ${count} intermediate directories.` : 'No intermediate directories found.');
}
