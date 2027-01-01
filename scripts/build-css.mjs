import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/;\}/g, '}')
    .trim();
}

const portfolioCss = readFileSync(resolve(rootDir, 'assets/css/portfolio.css'), 'utf8');
const tailwindCss = readFileSync(resolve(rootDir, 'assets/css/tailwind-compiled.css'), 'utf8');
const bundle = `${minifyCss(portfolioCss)}\n${minifyCss(tailwindCss)}\n`;
const outPath = resolve(rootDir, 'assets/css/styles.min.css');
writeFileSync(outPath, bundle, 'utf8');
console.log(`Built ${outPath} (${bundle.length} bytes)`);
