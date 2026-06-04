import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress, Divider, Link
} from '@mui/material';
import { AgricultureOutlined, LockOutlined } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Clear error on change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await login(formData);

      // Redirect based on role
      if (data.role === 'Farmer') navigate('/farmer/dashboard');
      else if (data.role === 'Owner') navigate('/owner/dashboard');
      else if (data.role === 'Admin') navigate('/admin/dashboard');
      else navigate('/');

    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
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
    >
      <Card sx={{ width: '100%', maxWidth: 420, mx: 2 }} elevation={4}>
        <CardContent sx={{ p: 4 }}>

          {/* Logo & Title */}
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
            <LockOutlined color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Login to your account
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit}>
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
                : 'Login'
              }
            </Button>
          </Box>

          {/* Register Link */}
          <Box textAlign="center" mt={3}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link component={RouterLink} to="/register" color="primary">
                Register here
              </Link>
            </Typography>
          </Box>

        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;