# Retro Horror Pixel Adventure - Frontend

A lightweight React-based web client for a retro, pixelated horror experience.

## Features Implemented

- Pixelated 2D canvas rendering (tile map, player, enemy display)
- Player movement: WASD / Arrow Keys
- Interaction: E to pick up nearby items
- Audio: synthesized SFX and looping ambient drone (starts on first user interaction)
- Inventory: item pickup and use (medkit heals; notes/keys display hints)
- Save/Load: localStorage-based with UI buttons
- UI Overlays: health/sanity bars and current objective
- Menus: Pause (Esc) and Settings (O) with mute toggle and pixel scale
- Theme: light/dark toggle with persistence

## Controls

- Move: WASD / Arrow Keys
- Interact / Pickup: E
- Pause: Esc
- Settings: O
- Save/Load: buttons on the inventory bar
- Theme toggle: top right

## Development

- `npm start`: Run dev server at http://localhost:3000
- `npm test`: Run tests
- `npm run build`: Production build

No external assets are required; the demo uses procedural rendering and WebAudio.
