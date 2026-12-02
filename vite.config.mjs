// El código del juego vive en src/game/NN-nombre.js. De momento todos los archivos comparten
// un mismo ámbito (como cuando era un único <script>): este plugin los une en orden en un
// módulo virtual, con mapas de código para que los errores señalen el archivo y la línea reales.
// La idea es ir convirtiéndolos poco a poco en módulos con import/export.
import { defineConfig } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import MagicString, { Bundle } from 'magic-string';

const GAME_DIR = resolve(__dirname, 'src/game');
const ID = 'virtual:game', RID = '\0' + ID;

function gameBundle() {
  return {
    name: 'game-bundle',
    resolveId(id) { if (id === ID) return RID; },
    load(id) {
      if (id !== RID) return;
      const files = readdirSync(GAME_DIR).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
      const b = new Bundle();
      b.prepend("import GAME_DATA from '/src/data/game-data.json';\n");
      for (const f of files) {
        const p = resolve(GAME_DIR, f); this.addWatchFile(p);
        b.addSource({ filename: p, content: new MagicString(readFileSync(p, 'utf8')) });
      }
      return { code: b.toString(), map: b.generateMap({ hires: true, includeContent: true }) };
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(GAME_DIR)) { server.ws.send({ type: 'full-reload' }); return []; }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [gameBundle()],
  build: { target: 'es2022', sourcemap: true, chunkSizeWarningLimit: 2000 },
  server: { port: 5173 },
});
