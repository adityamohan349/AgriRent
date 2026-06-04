import React from 'react';
import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Typography
} from '@mui/material';
import { WarningAmberOutlined } from '@mui/icons-material';

const ConfirmDialog = ({
  open, title, message,
  onConfirm, onCancel,
  confirmText = 'Confirm',
  confirmColor = 'error'
}) => {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>
        <WarningAmberOutlined
          color="warning"
          sx={{ mr: 1, verticalAlign: 'middle' }}
        />
        {title}
      </DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button onClick={onCancel} variant="outlined" fullWidth>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={confirmColor}
          fullWidth
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;