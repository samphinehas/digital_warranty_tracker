import React from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Confirmation modal for delete actions.
 * Props: isOpen, title, description, onConfirm, onCancel, loading
 */
export default function ConfirmModal({ isOpen, title, description, onConfirm, onCancel, loading }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
          <div style={{
            width:44, height:44, borderRadius:'var(--radius-md)',
            background:'var(--red-50)', display:'flex', alignItems:'center',
            justifyContent:'center', flexShrink:0,
          }}>
            <AlertTriangle size={22} color="var(--red-600)" />
          </div>
          <div>
            <div className="modal-title" style={{ marginBottom:2 }}>{title}</div>
            <div className="modal-desc" style={{ marginBottom:0 }}>{description}</div>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
