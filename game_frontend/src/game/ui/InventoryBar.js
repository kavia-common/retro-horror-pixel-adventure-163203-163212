import React from 'react';

// PUBLIC_INTERFACE
export default function InventoryBar({ items, onUseItem, onSave, onLoad }) {
  /** Bottom inventory strip with Save/Load buttons. */
  return (
    <div className="inventory-bar">
      <div className="inventory-list ui-panel">
        {items.length === 0 ? (
          <div style={{ padding: 8, color: 'var(--game-text-dim)' }}>No items</div>
        ) : items.map(item => (
          <button
            key={item.id}
            className={`inventory-item ${item.used ? 'used' : ''}`}
            title={`${item.name}${item.used ? ' (used)' : ''}`}
            onClick={() => {
              window.dispatchEvent(new CustomEvent('game:use-item', { detail: item.id }));
              if (onUseItem) onUseItem(item.id);
            }}
          >
            <span style={{ fontSize: 20 }}>{item.icon}</span>
          </button>
        ))}
      </div>
      <div className="inventory-actions">
        <button className="ui-btn" onClick={onSave}>💾 Save</button>
        <button className="ui-btn" onClick={onLoad}>📂 Load</button>
      </div>
    </div>
  );
}
