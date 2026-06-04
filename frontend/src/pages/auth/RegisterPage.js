import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress, Divider,
  Link, ToggleButton, ToggleButtonGroup
} from '@mui/material';
import {
  AgricultureOutlined, PersonAddOutlined,
  GrassOutlined, PrecisionManufacturingOutlined
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 'Farmer', // Default role
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRoleChange = (e, newRole) => {
    if (newRole) setFormData({ ...formData, role: newRole });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register(formData);
      setSuccess(
        `Account created successfully! 
         ${formData.role === 'Owner'
           ? 'Please wait for admin verification before listing equipment.'
           : 'You can now login.'}`
      );
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bgcolor="#f5f5f5"
      py={4}
    >
      <Card sx={{ width: '100%', maxWidth: 480, mx: 2 }} elevation={4}>
        <CardContent sx={{ p: 4 }}>

          {/* Logo */}
          <Box textAlign="center" mb={3}>
            <AgricultureOutlined
              sx={{ fontSize: 48, color: 'primary.main' }}
            />
            <Typography variant="h5" fontWeight="bold" color="primary">
              AgriRent
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Farmer Equipment Rental Platform
            </Typography>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Title */}
          <Box display="flex" alignItems="center" gap={1} mb={3}>
            <PersonAddOutlined color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Create your account
            </Typography>
          </Box>

          {/* Role Selection */}
          <Typography variant="body2" color="text.secondary" mb={1}>
            I am a:
          </Typography>
          <ToggleButtonGroup
            value={formData.role}
            exclusive
            onChange={handleRoleChange}
            fullWidth
            sx={{ mb: 3 }}
          >
            <ToggleButton value="Farmer" color="success">
              <GrassOutlined sx={{ mr: 1 }} />
              Farmer (Renter)
            </ToggleButton>
            <ToggleButton value="Owner" color="warning">
              <PrecisionManufacturingOutlined sx={{ mr: 1 }} />
              Owner (Vendor)
            </ToggleButton>
          </ToggleButtonGroup>

          {/* Owner notice */}
          {formData.role === 'Owner' && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Owner accounts require admin verification before
              you can list equipment.
            </Alert>
          )}

          {/* Alerts */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Phone Number"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
            />
            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
            >
              {loading
                ? <CircularProgress size={24} color="inherit" />
                : 'Create Account'
              }
            </Button>
          </Box>

          {/* Login Link */}
          <Box textAlign="center" mt={3}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Link component={RouterLink} to="/login" color="primary">
                Login here
              </Link>
            </Typography>
          </Box>

        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;