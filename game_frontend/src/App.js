import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import './game/styles/theme.css';
import Game from './game/Game';
import UIOverlay from './game/ui/UIOverlay';
import PauseMenu from './game/ui/PauseMenu';
import SettingsMenu from './game/ui/SettingsMenu';
import InventoryBar from './game/ui/InventoryBar';
import { AudioProvider } from './game/core/AudioManager';
import { SaveProvider } from './game/core/SaveSystem';
import { ThemeProvider, useTheme } from './game/ui/ThemeContext';

function RootShell() {
  const { theme, toggleTheme } = useTheme();
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [playerState, setPlayerState] = useState({ hp: 100, maxHp: 100, sanity: 100, items: [] });
  const [objective, setObjective] = useState('Explore the mansion...');
  const [muted, setMuted] = useState(false);
  const [pixelScale, setPixelScale] = useState(3);

  // keyboard handling for pause/settings
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'o') {
        setShowSettings((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // inventory/state updaters passed to Game component
  const gameCallbacks = useMemo(() => ({
    onPlayerState: setPlayerState,
    onInventory: setInventory,
    onObjective: setObjective
  }), []);

  return (
    <div className="App app-shell" data-theme={theme}>
      <header className="top-bar" style={{ background: 'var(--game-primary)', borderBottom: '1px solid var(--game-border)' }}>
        <div className="top-left">
          <span className="game-title">RETRO HORROR: THE MANSION</span>
        </div>
        <div className="top-right">
          <button className="ui-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
          <button className="ui-btn" onClick={() => setPaused((p) => !p)} aria-label="Pause game">⏸ Pause</button>
          <button className="ui-btn" onClick={() => setShowSettings(true)} aria-label="Open settings">⚙️ Settings</button>
        </div>
      </header>

      <main className="game-stage">
        <AudioProvider muted={muted}>
          <SaveProvider>
            <div className="game-wrapper">
              <Game
                paused={paused}
                pixelScale={pixelScale}
                muted={muted}
                callbacks={gameCallbacks}
              />
              <UIOverlay
                hp={playerState.hp}
                maxHp={playerState.maxHp}
                sanity={playerState.sanity}
                objective={objective}
                accent="#fbc02d"
                danger="#e53935"
              />
            </div>
            <InventoryBar
              items={inventory}
              onUseItem={(id) => {
                // The Game engine also listens to this via callbacks; we keep UI optimistic.
                setInventory((prev) => prev.map(i => i.id === id ? { ...i, used: true } : i));
              }}
              onSave={() => window.dispatchEvent(new CustomEvent('game:save'))}
              onLoad={() => window.dispatchEvent(new CustomEvent('game:load'))}
            />
            <PauseMenu
              open={paused}
              onResume={() => setPaused(false)}
              onSettings={() => { setShowSettings(true); }}
              onQuit={() => window.location.reload()}
            />
            <SettingsMenu
              open={showSettings}
              onClose={() => setShowSettings(false)}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
              pixelScale={pixelScale}
              onChangeScale={(s) => setPixelScale(s)}
            />
          </SaveProvider>
        </AudioProvider>
      </main>

      <footer className="bottom-spacer" />
    </div>
  );
}

// PUBLIC_INTERFACE
export default function App() {
  /**
   * Root application with Theme provider and game runtime.
   * Provides: canvas game, overlays for health/objectives, inventory bar, pause/settings menus,
   * and save/load events. Theme is applied as data-theme to support dark horror style.
   */
  return (
    <ThemeProvider defaultTheme="light">
      <RootShell />
    </ThemeProvider>
  );
}
