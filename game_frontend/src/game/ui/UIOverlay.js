import React from 'react';

// PUBLIC_INTERFACE
export default function UIOverlay({ hp, maxHp, sanity, objective, accent, danger }) {
  /** HUD overlay displaying health, sanity and current objective message. */
  const hpPct = Math.max(0, Math.min(100, (hp / (maxHp || 1)) * 100));
  const sanityPct = Math.max(0, Math.min(100, sanity));

  return (
    <>
      <div className="hud ui-panel">
        <div className="hud-block">
          <div style={{ color: danger, marginBottom: 4, fontSize: 12, fontFamily: 'monospace' }}>HP</div>
          <div className="health-bar"><div className="health-fill" style={{ width: `${hpPct}%` }} /></div>
        </div>
        <div className="hud-block">
          <div style={{ color: accent, marginBottom: 4, fontSize: 12, fontFamily: 'monospace' }}>SANITY</div>
          <div className="sanity-bar"><div className="sanity-fill" style={{ width: `${sanityPct}%` }} /></div>
        </div>
      </div>
      <div className="objective">{objective}</div>
    </>
  );
}
