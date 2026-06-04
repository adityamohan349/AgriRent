import React, { useState, useEffect } from 'react';
import {
  Grid, Typography, Box, Button, Chip,
  Divider, Alert, CircularProgress, Paper,
  TextField
} from '@mui/material';
import {
  LocationOnOutlined, CurrencyRupeeOutlined,
  CalendarMonthOutlined, PersonOutlined,
  ArrowBackOutlined, CheckCircleOutlined,
  CancelOutlined
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import PageLayout from '../../components/PageLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import equipmentService from '../../services/equipmentService';
import rentalService from '../../services/rentalService';
import { useAuth } from '../../context/AuthContext';

const EquipmentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isFarmer } = useAuth();

  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Rental form state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [farmerNote, setFarmerNote] = useState('');
  const [rentalLoading, setRentalLoading] = useState(false);
  const [rentalError, setRentalError] = useState('');
  const [rentalSuccess, setRentalSuccess] = useState('');

  useEffect(() => {
    fetchEquipment();
  }, [id]);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentService.getById(id);
      setEquipment(data);
    } catch (err) {
      setError('Equipment not found.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate total days and price
  const totalDays = startDate && endDate
    ? endDate.diff(startDate, 'day')
    : 0;

  const totalPrice = totalDays > 0
    ? totalDays * (equipment?.pricePerDay || 0)
    : 0;

  const handleRentalSubmit = async () => {
    if (!startDate || !endDate) {
      setRentalError('Please select start and end dates.');
      return;
    }
    if (totalDays <= 0) {
      setRentalError('End date must be after start date.');
      return;
    }

    setRentalLoading(true);
    setRentalError('');

    try {
      await rentalService.create({
        farmerId: user.userId,
        equipmentId: equipment.id,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        farmerNote: farmerNote,
      });

      setRentalSuccess(
        `Rental request sent successfully! 
         Total: ₹${totalPrice} for ${totalDays} days.`
      );
      setStartDate(null);
      setEndDate(null);
      setFarmerNote('');
    } catch (err) {
      setRentalError(
        err.response?.data?.error || 'Failed to send request.'
      );
    } finally {
      setRentalLoading(false);
    }
  };

  if (loading) return (
    <PageLayout>
      <LoadingSpinner message="Loading equipment details..." />
    </PageLayout>
  );

  if (error) return (
    <PageLayout>
      <Alert severity="error">{error}</Alert>
    </PageLayout>
  );

  return (
    <PageLayout>
      {/* Back button */}
      <Button
        startIcon={<ArrowBackOutlined />}
        onClick={() => navigate('/')}
        sx={{ mb: 3 }}
      >
        Back to Browse
      </Button>

      <Grid container spacing={4}>
        {/* Left — Equipment Info */}
        <Grid item xs={12} md={7}>
          {/* Image */}
          <Box
            component="img"
            src={equipment.imageUrl ||
              'https://placehold.co/800x400?text=No+Image'}
            alt={equipment.name}
            width="100%"
            height={350}
            sx={{ objectFit: 'cover', borderRadius: 2, mb: 3 }}
          />

          {/* Category + Availability */}
          <Box display="flex" gap={1} mb={2}>
            <Chip
              label={equipment.category}
              color="primary"
              variant="outlined"
            />
            {equipment.isAvailable
              ? <Chip
                  icon={<CheckCircleOutlined />}
                  label="Available"
                  color="success"
                  variant="outlined"
                />
              : <Chip
                  icon={<CancelOutlined />}
                  label="Not Available"
                  color="error"
                  variant="outlined"
                />
            }
          </Box>

          {/* Name */}
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {equipment.name}
          </Typography>

          {/* Description */}
          <Typography color="text.secondary" paragraph>
            {equipment.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {/* Details */}
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Box display="flex" alignItems="center" gap={1}>
                <CurrencyRupeeOutlined color="success" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Price per day
                  </Typography>
                  <Typography variant="h6" color="success.main"
                    fontWeight="bold">
                    ₹{equipment.pricePerDay}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={6}>
              <Box display="flex" alignItems="center" gap={1}>
                <PersonOutlined color="primary" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Owner
                  </Typography>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {equipment.ownerName || 'Unknown'}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1}>
                <LocationOnOutlined color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Location
                  </Typography>
                  <Typography variant="subtitle1">
                    {equipment.village && `${equipment.village}, `}
                    {equipment.district}, {equipment.state} -
                    {equipment.pincode}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Grid>

        {/* Right — Rental Request Form */}
        <Grid item xs={12} md={5}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 2, position: 'sticky', top: 80 }}>
            <Box display="flex" alignItems="center" gap={1} mb={3}>
              <CalendarMonthOutlined color="primary" />
              <Typography variant="h6" fontWeight="bold">
                Request Rental
              </Typography>
            </Box>

            {/* Not logged in */}
            {!isAuthenticated && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Please{' '}
                <strong
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/login')}
                >
                  login
                </strong>
                {' '}to request this equipment.
              </Alert>
            )}

            {/* Not a farmer */}
            {isAuthenticated && !isFarmer() && (
              <Alert severity="warning">
                Only farmers can request equipment rentals.
              </Alert>
            )}

            {/* Not available */}
            {!equipment.isAvailable && (
              <Alert severity="error" sx={{ mb: 2 }}>
                This equipment is currently not available.
              </Alert>
            )}

            {/* Rental Form — only for farmers */}
            {isAuthenticated && isFarmer() && equipment.isAvailable && (
              <>
                {rentalError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {rentalError}
                  </Alert>
                )}
                {rentalSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {rentalSuccess}
                  </Alert>
                )}

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Box display="flex" flexDirection="column" gap={2}>
                    <DatePicker
                      label="Start Date"
                      value={startDate}
                      onChange={setStartDate}
                      minDate={dayjs().add(1, 'day')}
                      slotProps={{
                        textField: { fullWidth: true, size: 'small' }
                      }}
                    />
                    <DatePicker
                      label="End Date"
                      value={endDate}
                      onChange={setEndDate}
                      minDate={startDate
                        ? startDate.add(1, 'day')
                        : dayjs().add(2, 'day')}
                      slotProps={{
                        textField: { fullWidth: true, size: 'small' }
                      }}
                    />
                  </Box>
                </LocalizationProvider>

                {/* Price calculation */}
                {totalDays > 0 && (
                  <Box
                    bgcolor="success.50"
                    border="1px solid"
                    borderColor="success.200"
                    borderRadius={1}
                    p={2}
                    mt={2}
                  >
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2" color="text.secondary">
                        Duration
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {totalDays} days
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2" color="text.secondary">
                        Price per day
                      </Typography>
                      <Typography variant="body2">
                        ₹{equipment.pricePerDay}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box display="flex" justifyContent="space-between">
                      <Typography fontWeight="bold">Total Price</Typography>
                      <Typography
                        fontWeight="bold"
                        color="success.main"
                        variant="h6"
                      >
                        ₹{totalPrice}
                      </Typography>
                    </Box>
                  </Box>
                )}

                <TextField
                  fullWidth
                  label="Note to Owner (optional)"
                  multiline
                  rows={3}
                  value={farmerNote}
                  onChange={(e) => setFarmerNote(e.target.value)}
                  placeholder="E.g. Need for wheat harvesting..."
                  sx={{ mt: 2 }}
                  size="small"
                />

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{ mt: 2 }}
                  onClick={handleRentalSubmit}
                  disabled={rentalLoading || !startDate || !endDate}
                >
                  {rentalLoading
                    ? <CircularProgress size={24} color="inherit" />
                    : `Send Rental Request${totalDays > 0
                        ? ` • ₹${totalPrice}`
                        : ''}`
                  }
                </Button>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </PageLayout>
  );
};

export default EquipmentDetailPage;