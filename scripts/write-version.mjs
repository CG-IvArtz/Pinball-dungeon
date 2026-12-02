// Escribe public/version.json con la versión del juego, para que las copias abiertas detecten que hay una nueva.
import {readFileSync, writeFileSync} from 'node:fs';
const src = readFileSync(new URL('../src/game/21-informes.js', import.meta.url), 'utf8');
const v = (src.match(/GAME_VERSION = '([^']+)'/) || [])[1];
if (!v) throw new Error('No encuentro GAME_VERSION');
writeFileSync(new URL('../public/version.json', import.meta.url), JSON.stringify({v}) + '\n');
console.log('version.json →', v);
