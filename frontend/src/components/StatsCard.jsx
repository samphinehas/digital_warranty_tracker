import React from 'react';

/** Reusable stat card used on the Dashboard */
export default function StatsCard({ icon: Icon, value, label, colorClass, trend }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${colorClass}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
        {trend !== undefined && (
          <div style={{ fontSize: 11, marginTop: 4,
            color: trend >= 0 ? 'var(--green-600)' : 'var(--red-500)' }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)} this month
          </div>
        )}
      </div>
    </div>
  );
}
