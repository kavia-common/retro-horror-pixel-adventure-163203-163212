import React from 'react';

// PUBLIC_INTERFACE
export default function PauseMenu({ open, onResume, onSettings, onQuit }) {
  /** Modal pause menu with resume, settings and quit. */
  if (!open) return null;
  return (
    <div className="modal-backdrop" aria-modal="true" role="dialog" aria-label="Pause menu">
      <div className="modal">
        <h2>Paused</h2>
        <div className="row">
          <button className="ui-btn" onClick={onResume}>▶ Resume</button>
          <button className="ui-btn" onClick={onSettings}>⚙ Settings</button>
          <div className="grow" />
          <button className="ui-btn" onClick={onQuit}>⏹ Quit</button>
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          Controls: WASD/Arrows to move, E to interact, Esc to toggle pause, O to open settings.
        </p>
      </div>
    </div>
  );
}
