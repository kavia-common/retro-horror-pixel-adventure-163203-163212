import React from 'react';

// PUBLIC_INTERFACE
export default function SettingsMenu({ open, onClose, muted, onToggleMute, pixelScale, onChangeScale }) {
  /** Modal settings menu for audio and render scale. */
  if (!open) return null;
  return (
    <div className="modal-backdrop" aria-modal="true" role="dialog" aria-label="Settings">
      <div className="modal">
        <h2>Settings</h2>
        <div className="row" style={{ marginBottom: 10 }}>
          <span>Audio</span>
          <div className="grow" />
          <button className="ui-btn" onClick={onToggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
        </div>
        <div className="row" style={{ marginBottom: 10 }}>
          <span>Pixel Scale</span>
          <div className="grow" />
          <select
            aria-label="Pixel scale"
            className="ui-btn"
            value={pixelScale}
            onChange={(e) => onChangeScale(parseInt(e.target.value, 10))}
          >
            <option value={2}>2x</option>
            <option value={3}>3x</option>
            <option value={4}>4x</option>
          </select>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="ui-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
