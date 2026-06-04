import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Grid, MenuItem, Alert,
  CircularProgress, Typography
} from '@mui/material';
import equipmentService from '../services/equipmentService';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { value: 1, label: 'Tractor' },
  { value: 2, label: 'Harvester' },
  { value: 3, label: 'Irrigation' },
  { value: 4, label: 'Sprayer' },
  { value: 5, label: 'Seeder' },
  { value: 6, label: 'Other' },
];

const AddEquipmentDialog = ({ open, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 1,
    pricePerDay: '',
    imageUrl: '',
    village: '',
    district: '',
    state: '',
    pincode: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      await equipmentService.create({
        ...formData,
        pricePerDay: parseFloat(formData.pricePerDay),
        ownerId: user.userId,
      });
      onSuccess();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add equipment.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '', description: '', category: 1,
      pricePerDay: '', imageUrl: '', village: '',
      district: '', state: '', pincode: '',
    });
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          🚜 Add New Equipment
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        )}
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth label="Equipment Name"
              name="name" value={formData.name}
              onChange={handleChange} required size="small"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth label="Description"
              name="description" value={formData.description}
              onChange={handleChange} multiline rows={2} size="small"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth select label="Category"
              name="category" value={formData.category}
              onChange={handleChange} size="small"
            >
              {CATEGORIES.map(c => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth label="Price Per Day (₹)"
              name="pricePerDay" value={formData.pricePerDay}
              onChange={handleChange} type="number"
              required size="small"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth label="Image URL (optional)"
              name="imageUrl" value={formData.imageUrl}
              onChange={handleChange} size="small"
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2"
              color="text.secondary" mb={1}>
              📍 Location Details
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth label="Village (optional)"
              name="village" value={formData.village}
              onChange={handleChange} size="small"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth label="District"
              name="district" value={formData.district}
              onChange={handleChange} required size="small"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth label="State"
              name="state" value={formData.state}
              onChange={handleChange} required size="small"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth label="Pincode"
              name="pincode" value={formData.pincode}
              onChange={handleChange} required size="small"
              inputProps={{ maxLength: 6 }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button onClick={handleClose} variant="outlined" fullWidth>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          fullWidth
          disabled={loading}
        >
          {loading
            ? <CircularProgress size={20} color="inherit" />
            : 'Add Equipment'
          }
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddEquipmentDialog;