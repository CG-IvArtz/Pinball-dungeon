# Pinball de mazmorra

Roguelike de pachinko en una mazmorra. Código web (HTML + JavaScript + canvas) empaquetado como juego de escritorio con Electron.

## Requisitos
- [Node.js](https://nodejs.org) 20 o superior (LTS).

## Primeros pasos
```bash
npm install        # una vez
npm run dev        # el juego en el navegador, con recarga al guardar (http://localhost:5173)
npm run app:dev    # el juego en su ventana de escritorio, con recarga
npm run app        # compila y abre la versión de escritorio
```

## Generar el juego
```bash
npm run dist:win   # instalador y versión portable para Windows en release/
npm run dist       # para el sistema en el que estés
npm run single     # un solo index.html + assets/ en dist-single/ (para la versión web/artefacto)
npm run check      # comprueba datos y sintaxis
```

## Estructura
```
index.html                 marcado de las pantallas
src/styles.css             estilos
src/data/game-data.json    datos: objetos, reliquias, enemigos, desafíos, actos…
src/game/NN-nombre.js      código del juego, por secciones (se cargan en orden)
public/assets/             imágenes (fondos, mesa, enemigos)
electron/main.cjs          ventana, guardado en archivos, Steam
electron/preload.cjs       puente seguro entre el juego y el escritorio
```

**Sobre `src/game/`:** de momento los archivos comparten un mismo ámbito, como cuando el juego era un único `<script>`; `vite.config.mjs` los une en orden. El siguiente paso es convertirlos poco a poco en módulos con `import`/`export`.

## Escritorio
- **Guardado:** en la app se guarda en archivos (`%APPDATA%/Pinball de mazmorra/saves/` en Windows), con copia `.bak`. La primera vez se importa la partida del navegador si la hay. En el navegador se sigue usando `localStorage`.
- **Pantalla completa:** F11 o Alt+Enter.
- **Steam:** si `steamworks.js` está instalado y Steam abierto, cada desafío completado activa el logro con su id en mayúsculas (`C1`, `C2`…). Por defecto usa el App ID 480 (pruebas de Valve); el real se pasa con la variable `STEAM_APP_ID`.
