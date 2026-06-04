import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  Pending:   { color: 'warning',  label: '⏳ Pending'   },
  Approved:  { color: 'success',  label: '✅ Approved'  },
  Active:    { color: 'info',     label: '🔵 Active'    },
  Returned:  { color: 'default',  label: '📦 Returned'  },
  Rejected:  { color: 'error',    label: '❌ Rejected'  },
  Cancelled: { color: 'default',  label: '⚫ Cancelled' },
};

const StatusChip = ({ status }) => {
  const config = statusConfig[status] || {
    color: 'default', label: status
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="outlined"
    />
  );
};

export default StatusChip;