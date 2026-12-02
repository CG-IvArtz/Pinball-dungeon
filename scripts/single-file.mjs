// Genera dist-single/index.html: el juego en un solo HTML (JS y CSS en línea) + assets/, como el artefacto web.
import { readFileSync, writeFileSync, mkdirSync, cpSync, readdirSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
let out = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, f) => `<style>${readFileSync('dist/' + f, 'utf8')}</style>`)
  .replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, f) => `<script type="module">${readFileSync('dist/' + f, 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, '')}</script>`)
  .replace(/<script src="\.\/(assets\/[^"]+\.js)"><\/script>/g, (_, f) => `<script>${readFileSync('dist/' + f, 'utf8')}</script>`);
mkdirSync('dist-single', { recursive: true });
writeFileSync('dist-single/index.html', out);
cpSync('public/assets', 'dist-single/assets', { recursive: true });
console.log('dist-single/index.html', (out.length / 1024).toFixed(0) + ' KB');
