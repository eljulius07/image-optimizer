// Fetches sharp's prebuilt native binaries for a target platform into node_modules.
//
// npm only installs the @img/sharp-* package matching the *host* platform, so building
// a Windows installer on macOS (or vice versa) ships an app without the right runtime and
// fails at launch with: Could not load the "sharp" module using the win32-x64 runtime.
//
// This downloads the requested @img package(s) via `npm pack` and extracts them in place,
// WITHOUT running a full `npm install` — so the host's own binaries are left untouched and
// `package:all` (mac + win in one pass) keeps working. No changes to package.json/lockfile.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const nodeModules = join(rootDir, 'node_modules');

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error('Usage: node scripts/fetch-sharp-binaries.mjs <@img/package> [...]');
  process.exit(1);
}

function resolveSharpVersion() {
  const installed = join(nodeModules, 'sharp', 'package.json');
  if (existsSync(installed)) {
    return JSON.parse(readFileSync(installed, 'utf8')).version;
  }
  const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'));
  const range = pkg.dependencies?.sharp ?? pkg.devDependencies?.sharp;
  if (!range) throw new Error('sharp is not listed as a dependency');
  return range.replace(/^[^0-9]*/, '');
}

function hasNativeBinary(dir) {
  if (!existsSync(dir)) return false;
  return readdirSync(dir, { withFileTypes: true }).some((entry) =>
    entry.isDirectory()
      ? hasNativeBinary(join(dir, entry.name))
      : entry.name.endsWith('.node'),
  );
}

const version = resolveSharpVersion();

for (const name of targets) {
  const destDir = join(nodeModules, ...name.split('/'));
  if (hasNativeBinary(destDir)) {
    console.log(`✓ ${name} already present`);
    continue;
  }

  const spec = `${name}@${version}`;
  console.log(`↓ fetching ${spec} ...`);
  const tmp = mkdtempSync(join(tmpdir(), 'sharp-bin-'));
  try {
    const out = execFileSync('npm', ['pack', spec, '--pack-destination', tmp, '--loglevel', 'error'], {
      cwd: rootDir,
      encoding: 'utf8',
    });
    const tgz = out.trim().split('\n').pop().trim();
    execFileSync('tar', ['-xzf', join(tmp, tgz), '-C', tmp]);

    mkdirSync(dirname(destDir), { recursive: true });
    rmSync(destDir, { recursive: true, force: true });
    renameSync(join(tmp, 'package'), destDir);
    console.log(`✓ installed ${name}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
