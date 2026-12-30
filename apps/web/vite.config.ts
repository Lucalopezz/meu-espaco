import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');
const SEMVER_REGEX = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/**
 * Compara duas versões SemVer (`X.Y.Z`) numericamente.
 */
function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

/**
 * Resolve a versão embutida no bundle do frontend priorizando `APP_VERSION`,
 * depois a maior tag SemVer local do Git e por fim o `package.json` raiz.
 */
function resolveBuildVersion(): string {
  const envMatch = SEMVER_REGEX.exec((process.env.APP_VERSION || '').trim());
  if (envMatch) return `${envMatch[1]}.${envMatch[2]}.${envMatch[3]}`;

  const candidates: string[] = [];

  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(WORKSPACE_ROOT, 'package.json'), 'utf8')
    ) as { version?: string };
    const pkgMatch = SEMVER_REGEX.exec((pkg.version || '').trim());
    if (pkgMatch) candidates.push(`${pkgMatch[1]}.${pkgMatch[2]}.${pkgMatch[3]}`);
  } catch {
    // Fallback abaixo
  }

  try {
    const tagsDir = path.join(WORKSPACE_ROOT, '.git', 'refs', 'tags');
    if (fs.existsSync(tagsDir)) {
      for (const entry of fs.readdirSync(tagsDir)) {
        const m = SEMVER_REGEX.exec(entry.trim());
        if (m) candidates.push(`${m[1]}.${m[2]}.${m[3]}`);
      }
    }
    const packedRefs = path.join(WORKSPACE_ROOT, '.git', 'packed-refs');
    if (fs.existsSync(packedRefs)) {
      const content = fs.readFileSync(packedRefs, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const refMatch = line.match(/refs\/tags\/([^\s^]+)$/);
        if (refMatch) {
          const m = SEMVER_REGEX.exec(refMatch[1]);
          if (m) candidates.push(`${m[1]}.${m[2]}.${m[3]}`);
        }
      }
    }
  } catch {
    // Sem acesso a .git em builds isolados
  }

  if (candidates.length === 0) return '1.9.0';
  return candidates.sort(compareSemver)[candidates.length - 1];
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(resolveBuildVersion()),
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8095',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
