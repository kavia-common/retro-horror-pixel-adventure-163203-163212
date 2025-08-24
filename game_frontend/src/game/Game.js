import React, { useEffect, useRef } from 'react';
import Input from './core/Input';
import { useAudio } from './core/AudioManager';
import { useSave } from './core/SaveSystem';

/**
 * Basic 2D pixel canvas game.
 * - Renders a tile-based scene with a player and simple enemy sprites (display only)
 * - Handles keyboard movement (WASD/Arrows), interact (E), inventory pickup
 * - Emits callbacks to update UI overlays and inventory
 * - Listens to custom events 'game:save' and 'game:load'
 */

const TILE_SIZE = 16;
const WORLD_W = 32;
const WORLD_H = 18;

function makeInitialWorld() {
  // simple layout: walls border, some items scattered
  const tiles = new Array(WORLD_H).fill(0).map(() => new Array(WORLD_W).fill(0));
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      const isBorder = x === 0 || y === 0 || x === WORLD_W - 1 || y === WORLD_H - 1;
      tiles[y][x] = isBorder ? 2 : 1; // 2: wall, 1: floor
    }
  }
  const items = [
    { id: 'key-brass', x: 5, y: 5, name: 'Brass Key', icon: '🗝️', used: false },
    { id: 'medkit', x: 10, y: 8, name: 'Medkit', icon: '🩹', used: false },
    { id: 'note1', x: 22, y: 12, name: 'Note', icon: '📝', used: false },
  ];
  const enemies = [
    { id: 'shadow1', x: 20, y: 6, dir: 1 },
    { id: 'shadow2', x: 14, y: 14, dir: -1 },
  ];
  return { tiles, items, enemies };
}

export default function Game({ paused, pixelScale = 3, muted, callbacks }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(0);
  const audio = useAudio();
  const save = useSave();

  // initialize state
  useEffect(() => {
    const world = makeInitialWorld();
    const state = {
      world,
      player: { x: 3, y: 3, hp: 100, maxHp: 100, sanity: 100, facing: 1, inv: [] },
      objective: 'Explore the mansion...',
      time: 0,
    };
    stateRef.current = state;

    // start music on first interaction
    const startMusic = () => {
      if (!muted) audio.playMusic('bgm', { loop: true, volume: 0.4 });
      window.removeEventListener('keydown', startMusic);
      window.removeEventListener('mousedown', startMusic);
      window.removeEventListener('touchstart', startMusic);
    };
    window.addEventListener('keydown', startMusic);
    window.addEventListener('mousedown', startMusic);
    window.addEventListener('touchstart', startMusic);

    // listen to save/load events
    const doSave = () => {
      save.save({
        ...stateRef.current,
      });
    };
    const doLoad = () => {
      const loaded = save.load();
      if (loaded) {
        stateRef.current = loaded;
        // push to UI
        callbacks.onPlayerState({
          hp: loaded.player.hp,
          maxHp: loaded.player.maxHp,
          sanity: loaded.player.sanity,
        });
        callbacks.onInventory(loaded.player.inv);
        callbacks.onObjective(loaded.objective);
      }
    };
    window.addEventListener('game:save', doSave);
    window.addEventListener('game:load', doLoad);

    return () => {
      window.removeEventListener('keydown', startMusic);
      window.removeEventListener('mousedown', startMusic);
      window.removeEventListener('touchstart', startMusic);
      window.removeEventListener('game:save', doSave);
      window.removeEventListener('game:load', doLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // mute handling
  useEffect(() => {
    audio.setMuted(muted);
  }, [muted, audio]);

  // main loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const input = new Input();
    let last = performance.now();

    const desiredW = WORLD_W * TILE_SIZE * pixelScale;
    const desiredH = WORLD_H * TILE_SIZE * pixelScale;
    canvas.width = desiredW;
    canvas.height = desiredH;
    canvas.style.width = `${desiredW}px`;
    canvas.style.height = `${desiredH}px`;

    function withinWalls(nx, ny) {
      if (nx < 1 || ny < 1 || nx >= WORLD_W - 1 || ny >= WORLD_H - 1) return false;
      return true;
    }

    function pickUpAt(x, y, state) {
      const { items } = state.world;
      const idx = items.findIndex(it => it.x === x && it.y === y);
      if (idx >= 0) {
        const item = items[idx];
        items.splice(idx, 1);
        state.player.inv.push({ id: item.id, name: item.name, icon: item.icon, used: false });
        callbacks.onInventory(state.player.inv.slice());
        callbacks.onObjective(`Picked up ${item.name}.`);
        if (!muted) audio.playSfx('pickup', { volume: 0.6 });
      }
    }

    // helper to handle medkit usage (not a React hook)
    function medkitUse(inv, state) {
      const medIdx = inv.findIndex(i => i.id === 'medkit' && !i.used);
      if (medIdx >= 0) {
        inv[medIdx] = { ...inv[medIdx], used: true };
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 30);
        callbacks.onPlayerState({ hp: state.player.hp, maxHp: state.player.maxHp, sanity: state.player.sanity });
        callbacks.onInventory(inv.slice());
        callbacks.onObjective('You feel a bit better.');
        if (!muted) audio.playSfx('heal', { volume: 0.6 });
      }
    }

    // handle UI 'use item' click
    const onUseItem = (ev) => {
      const id = ev.detail;
      const state = stateRef.current;
      if (!state) return;
      if (id === 'medkit') {
        medkitUse(state.player.inv, state);
      } else if (id === 'note1') {
        callbacks.onObjective('A scribbled warning: "Beware the shadows."');
        if (!muted) audio.playSfx('paper', { volume: 0.5 });
      } else if (id === 'key-brass') {
        callbacks.onObjective('A brass key. It might open a locked door.');
        if (!muted) audio.playSfx('key', { volume: 0.5 });
      }
    };
    window.addEventListener('game:use-item', onUseItem);

    function drawGrid(ctx, state) {
      const { tiles } = state.world;
      for (let y = 0; y < WORLD_H; y++) {
        for (let x = 0; x < WORLD_W; x++) {
          const t = tiles[y][x];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          if (t === 2) {
            // wall
            ctx.fillStyle = '#1b1b1b';
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#0f0f0f';
            ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else {
            // floor
            ctx.fillStyle = '#262626';
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#202020';
            if ((x + y) % 2 === 0) ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          }
        }
      }
    }

    function drawItems(ctx, state) {
      ctx.font = '12px monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#fbc02d';
      state.world.items.forEach(it => {
        ctx.fillText(it.icon, it.x * TILE_SIZE + 2, it.y * TILE_SIZE + 1);
      });
    }

    function drawEnemies(ctx, state) {
      // Display only: moving shadow blobs
      ctx.fillStyle = 'rgba(229,57,53,0.9)';
      state.world.enemies.forEach((en, i) => {
        const px = en.x * TILE_SIZE + 4;
        const py = en.y * TILE_SIZE + 4;
        ctx.fillRect(px, py, TILE_SIZE - 8, TILE_SIZE - 8);
        // glowing eye
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(px + (i % 2 ? 6 : 3), py + 4, 2, 2);
        ctx.fillStyle = 'rgba(229,57,53,0.9)';
      });
    }

    function drawPlayer(ctx, state) {
      const { x, y } = state.player;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      ctx.fillStyle = '#90caf9';
      ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      // face marker
      ctx.fillStyle = '#0d47a1';
      ctx.fillRect(px + 6, py + 6, 3, 3);
    }

    function update(dt, state) {
      if (paused) return;
      state.time += dt;

      // enemies patrol horizontally
      state.world.enemies.forEach(en => {
        const nx = en.x + (en.dir > 0 ? 1 : -1) * dt * 0.005;
        if (nx < 2 || nx > WORLD_W - 3) {
          en.dir *= -1;
        } else {
          en.x = nx;
        }
      });

      // input
      let dx = 0, dy = 0;
      if (input.isDown('ArrowUp') || input.isDown('KeyW')) dy -= 1;
      if (input.isDown('ArrowDown') || input.isDown('KeyS')) dy += 1;
      if (input.isDown('ArrowLeft') || input.isDown('KeyA')) dx -= 1;
      if (input.isDown('ArrowRight') || input.isDown('KeyD')) dx += 1;

      if (dx !== 0 || dy !== 0) {
        const nx = Math.round(state.player.x + dx * 0.15);
        const ny = Math.round(state.player.y + dy * 0.15);
        if (withinWalls(nx, ny)) {
          state.player.x = nx; state.player.y = ny;
          if (!muted) audio.playSfx('step', { volume: 0.2 });
        }
      }

      // interact
      if (input.consume('KeyE')) {
        pickUpAt(state.player.x, state.player.y, state);
      }

      // passive sanity drain if near enemies
      const near = state.world.enemies.some(en => {
        const dx = Math.abs(Math.round(en.x) - state.player.x);
        const dy = Math.abs(Math.round(en.y) - state.player.y);
        return dx + dy < 3;
      });
      if (near) {
        state.player.sanity = Math.max(0, state.player.sanity - dt * 0.01);
        callbacks.onPlayerState({ hp: state.player.hp, maxHp: state.player.maxHp, sanity: state.player.sanity });
      }
    }

    function render(ctx, state) {
      ctx.save();
      ctx.scale(pixelScale, pixelScale);
      ctx.imageSmoothingEnabled = false;
      drawGrid(ctx, state);
      drawItems(ctx, state);
      drawEnemies(ctx, state);
      drawPlayer(ctx, state);
      ctx.restore();
    }

    function frame(now) {
      const state = stateRef.current;
      const dt = Math.min(50, now - last);
      last = now;
      if (state) {
        update(dt, state);
        render(ctx, state);
      }
      rafRef.current = requestAnimationFrame(frame);
    }

    // initial push to UI
    const s = stateRef.current;
    callbacks.onPlayerState({ hp: s.player.hp, maxHp: s.player.maxHp, sanity: s.player.sanity });
    callbacks.onInventory(s.player.inv);
    callbacks.onObjective(s.objective);

    rafRef.current = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafRef.current);
      input.dispose();
      window.removeEventListener('game:use-item', onUseItem);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, pixelScale, muted]);

  return (
    <canvas
      className="canvas-root"
      ref={canvasRef}
      role="img"
      aria-label="Retro horror pixelated game canvas"
    />
  );
}
