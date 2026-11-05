import { execFileSync } from 'node:child_process';
const packages = ['@proxtractor/uikit', '@proxtractor/uikit/button', '@proxtractor/uikit/input', '@proxtractor/uikit/tabview'];
for (const name of packages) {
  try { execFileSync('pnpm', ['uninstall', '--global', name], { stdio: 'inherit' }); }
  catch { console.warn(`Could not remove global link ${name}; it may not be linked.`); }
}
