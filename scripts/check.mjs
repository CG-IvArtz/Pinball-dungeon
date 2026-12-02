// Comprobación rápida: que los datos sean JSON válido y que el código del juego compile (todos los archivos juntos).
import { readFileSync, readdirSync } from 'node:fs';
JSON.parse(readFileSync('src/data/game-data.json', 'utf8'));
const files = readdirSync('src/game').filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const code = files.map(f => readFileSync('src/game/' + f, 'utf8')).join('\n');
try { new Function('GAME_DATA', code); console.log(`OK · ${files.length} archivos · ${code.split('\n').length} líneas`); }
catch (e) { console.error('Error de sintaxis:', e.message); process.exit(1); }
