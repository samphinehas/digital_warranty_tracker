import React from 'react';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

/** Displays a colored status badge based on warranty status string */
export default function StatusBadge({ status }) {
  const config = {
    ACTIVE:        { label: 'Active',        cls: 'badge-active',   Icon: CheckCircle },
    EXPIRED:       { label: 'Expired',       cls: 'badge-expired',  Icon: XCircle },
    EXPIRING_SOON: { label: 'Expiring Soon', cls: 'badge-expiring', Icon: AlertTriangle },
  };
  const { label, cls, Icon } = config[status] || config['ACTIVE'];
  return (
    <span className={`badge ${cls}`}>
      <Icon size={11} />
      {label}
    </span>
  );
}
