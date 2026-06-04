import React, { useState, useEffect } from 'react';
import {
  Grid, Typography, Box, TextField, MenuItem,
  Select, FormControl, InputLabel, Button,
  InputAdornment, Alert
} from '@mui/material';
import {
  SearchOutlined, FilterListOutlined,
  RefreshOutlined
} from '@mui/icons-material';
import PageLayout from '../../components/PageLayout';
import EquipmentCard from '../../components/EquipmentCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import equipmentService from '../../services/equipmentService';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'Tractor', label: 'Tractor' },
  { value: 'Harvester', label: 'Harvester' },
  { value: 'Irrigation', label: 'Irrigation' },
  { value: 'Sprayer', label: 'Sprayer' },
  { value: 'Seeder', label: 'Seeder' },
  { value: 'Other', label: 'Other' },
];

const BrowseEquipmentPage = () => {
  const [equipment, setEquipment] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [district, setDistrict] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  // Fetch all equipment on load
  useEffect(() => {
    fetchEquipment();
  }, []);

  // Apply filters whenever equipment or filters change
  useEffect(() => {
    applyFilters();
  }, [equipment, search, category, district, availableOnly]);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentService.getAll();
      setEquipment(data);
    } catch (err) {
      setError('Failed to load equipment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...equipment];

    if (search)
      result = result.filter(e =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.description?.toLowerCase().includes(search.toLowerCase())
      );

    if (category)
      result = result.filter(e => e.category === category);

    if (district)
      result = result.filter(e =>
        e.district?.toLowerCase().includes(district.toLowerCase())
      );

    if (availableOnly)
      result = result.filter(e => e.isAvailable);

    setFiltered(result);
  };

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setDistrict('');
    setAvailableOnly(false);
  };

  return (
    <PageLayout>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          🚜 Browse Equipment
        </Typography>
        <Typography color="text.secondary">
          Find the right equipment for your farm
        </Typography>
      </Box>

      {/* Filters */}
      <Box
        bgcolor="white"
        p={3}
        borderRadius={2}
        mb={4}
        elevation={1}
        component="div"
        sx={{ boxShadow: 1 }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <FilterListOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight="bold">
            Filters
          </Typography>
        </Box>

        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Search equipment"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* Category */}
          <Grid item xs={12} sm={6} md={3}>
             <FormControl fullWidth size="small">
               <InputLabel id="category-label" shrink>Category</InputLabel>
                 <Select
                   labelId="category-label"
                   value={category}
                   label="Category"
                   onChange={(e) => setCategory(e.target.value)}
                   displayEmpty
                   notched
        >
           {CATEGORIES.map(c => (
             <MenuItem key={c.value} value={c.value}>
             {c.label}
             </MenuItem>
          ))}
            </Select>
            </FormControl>
          </Grid>

          {/* District */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="District"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
          </Grid>

          {/* Available Only + Reset */}
          <Grid item xs={12} sm={6} md={3}>
  <Box display="flex" flexDirection="column" gap={1}>
    <Button
      variant={availableOnly ? 'contained' : 'outlined'}
      color="success"
      size="small"
      onClick={() => setAvailableOnly(!availableOnly)}
      fullWidth
    >
      {availableOnly ? '✅ Available Only' : 'Available Only'}
    </Button>
    <Button
      variant="outlined"
      color="error"
      size="small"
      onClick={handleReset}
      startIcon={<RefreshOutlined />}
      fullWidth
    >
      Reset Filters
    </Button>
  </Box>
</Grid>
        </Grid>
      </Box>

      {/* Results count */}
      {!loading && (
        <Typography color="text.secondary" mb={2}>
          Showing <strong>{filtered.length}</strong> equipment
          {filtered.length !== equipment.length &&
            ` (filtered from ${equipment.length})`}
        </Typography>
      )}

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Loading equipment..." />
      ) : filtered.length === 0 ? (
        <EmptyState message="No equipment found matching your filters" />
      ) : (
        <Grid container spacing={3}>
          {filtered.map(equip => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={equip.id}>
              <EquipmentCard equipment={equip} />
            </Grid>
          ))}
        </Grid>
      )}
    </PageLayout>
  );
};

export default BrowseEquipmentPage;