// Runs a local Android build, then removes the Gradle/CMake intermediates
// it leaves in node_modules/*/android/{build,.cxx}. Without this, every
// local build regrows ~18 GB. The cleanup runs even if the build fails,
// and the build's exit code is preserved.
// Usage: node scripts/run-android.mjs [--release] [extra expo run:android args]
import { spawn } from 'node:child_process';
import { removeIntermediateDirs } from './clean-intermediates.mjs';

const args = process.argv.slice(2);
const release = args.includes('--release');
const extra = args.filter((arg) => arg !== '--release');
const buildArgs = ['--bun', 'expo', 'run:android', ...(release ? ['--variant', 'release'] : []), ...extra];
const child = spawn('bunx', buildArgs, { stdio: 'inherit' });

child.on('exit', (code, signal) => {
  const removed = removeIntermediateDirs(process.cwd());
  if (removed) console.log(`\n[run-android] Cleaned ${removed} intermediate directories.`);
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});

child.on('error', (err) => {
  console.error('[run-android] Failed to start build:', err.message);
  process.exit(1);
});
