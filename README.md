# Reinos de Acero

Vertical slice jugable en Phaser 3 + TypeScript + Vite para móvil portrait: pantalla inicial, arena táctica, elixir, cartas, invocación de unidades, IA, combate automático, torres y hechizos.

## Ejecutar

```bash
npm install
npm run dev
```

Build estático:

```bash
npm run build
```

## Assets

- Arena principal: `public/assets/environment/arena_board.png`
- Fondo pantalla inicial: `public/assets/ui/start_background.png`
- Cartas finales: `public/assets/cards/card_*_full.png`
- Sprites de unidades por estado/keyframe: `public/assets/sprites/unit_*_{spawn,idle,walk,attack,hit,death}_*.png`
- FX de hechizos/impactos: `public/assets/fx/fx_*_*.png`
- UI/HUD: `public/assets/ui/*.png`

## Pipeline

```bash
npm run process:arena
npm run process:units
npm run clean:cards
```

## Layout

La escena usa coordenadas lógicas `1080x2338` para encajar de forma exacta en capturas móviles `390x844`. El layout está centralizado en `src/game/config/layout.ts`, con escalado vertical matemático del campo y HUD anclado al fondo.

## Publicación

El proyecto incluye `.github/workflows/pages.yml`. Al subir la rama `main` a GitHub, GitHub Actions compila con `npm run build` y publica `dist` en GitHub Pages.
