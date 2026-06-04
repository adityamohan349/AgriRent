import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Box,
  IconButton, Menu, MenuItem, Avatar, Chip
} from '@mui/material';
import { AgricultureOutlined, MenuOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, isFarmer, isOwner, isAdmin } =
    useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  // Role color for chip
  const getRoleColor = () => {
    if (isFarmer()) return 'success';
    if (isOwner()) return 'warning';
    if (isAdmin()) return 'error';
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar>
        {/* Logo */}
        <AgricultureOutlined sx={{ mr: 1 }} />
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{ flexGrow: 1, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          AgriRent
        </Typography>

        {/* Browse Equipment — always visible */}
        {isAuthenticated && (
            <Button color="inherit" onClick={() => navigate('/browse')}>
            Browse Equipment
        </Button>
        )}

        {/* Not logged in */}
        {!isAuthenticated && (
          <Box>
            <Button color="inherit" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              sx={{ ml: 1 }}
              onClick={() => navigate('/register')}
            >
              Register
            </Button>
          </Box>
        )}

        {/* Logged in — show role + menu */}
        {isAuthenticated && (
          <Box display="flex" alignItems="center" gap={1}>

            {/* Role-based nav buttons */}
            {isFarmer() && (
              <Button color="inherit"
                onClick={() => navigate('/farmer/dashboard')}>
                My Requests
              </Button>
            )}
            {isOwner() && (
              <Button color="inherit"
                onClick={() => navigate('/owner/dashboard')}>
                My Dashboard
              </Button>
            )}
            {isAdmin() && (
              <Button color="inherit"
                onClick={() => navigate('/admin/dashboard')}>
                Admin Panel
              </Button>
            )}

            {/* Role chip */}
            <Chip
              label={user?.role}
              color={getRoleColor()}
              size="small"
              sx={{ color: 'white', fontWeight: 'bold' }}
            />

            {/* User avatar + dropdown */}
            <IconButton color="inherit" onClick={handleMenuOpen}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                {user?.fullName?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">
                  {user?.fullName}
                </Typography>
              </MenuItem>
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;