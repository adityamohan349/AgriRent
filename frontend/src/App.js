import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Equipment Pages
import BrowseEquipmentPage from './pages/equipment/BrowseEquipmentPage';
import EquipmentDetailPage from './pages/equipment/EquipmentDetailPage';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';

// Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

// MUI Theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#2e7d32',    // Agriculture green
    },
    secondary: {
      main: '#ff8f00',    // Harvest orange
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />  
            <Route path="/browse" element={<BrowseEquipmentPage />} />
            <Route path="/equipment/:id"
              element={<EquipmentDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Farmer Routes */}
            <Route path="/farmer/dashboard" element={
              <ProtectedRoute allowedRoles={['Farmer']}>
                <FarmerDashboard />
              </ProtectedRoute>
            } />

            {/* Owner Routes */}
            <Route path="/owner/dashboard" element={
              <ProtectedRoute allowedRoles={['Owner']}>
                <OwnerDashboard />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;