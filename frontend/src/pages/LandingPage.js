import React from 'react';
import {
  Box, Typography, Button, Container,
  Grid, Card, CardContent, Chip
} from '@mui/material';
import {
  AgricultureOutlined,
  SearchOutlined,
  HandshakeOutlined,
  VerifiedOutlined,
  ArrowForwardOutlined,
  GrassOutlined,
  PrecisionManufacturingOutlined,
  SecurityOutlined,
  StarOutlined
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

// ---- Feature Card ----
const FeatureCard = ({ icon, title, description, color }) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      border: '1px solid',
      borderColor: 'grey.200',
      borderRadius: 3,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-6px)',
        boxShadow: 4,
      },
    }}
  >
    <CardContent sx={{ p: 3, textAlign: 'center' }}>
      <Box
        bgcolor={`${color}.50`}
        borderRadius="50%"
        width={64}
        height={64}
        display="flex"
        alignItems="center"
        justifyContent="center"
        mx="auto"
        mb={2}
      >
        {React.cloneElement(icon, {
          sx: { fontSize: 32, color: `${color}.main` }
        })}
      </Box>
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </CardContent>
  </Card>
);

// ---- Step Card ----
const StepCard = ({ number, title, description, color }) => (
  <Box textAlign="center">
    <Box
      bgcolor={color}
      color="white"
      borderRadius="50%"
      width={48}
      height={48}
      display="flex"
      alignItems="center"
      justifyContent="center"
      mx="auto"
      mb={2}
      fontWeight="bold"
      fontSize={20}
    >
      {number}
    </Box>
    <Typography variant="h6" fontWeight="bold" gutterBottom>
      {title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {description}
    </Typography>
  </Box>
);

// ---- Main Landing Page ----
const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isFarmer, isOwner } = useAuth();

  const handleGetStarted = () => {
    if (!isAuthenticated) navigate('/register');
    else if (isFarmer()) navigate('/browse');
    else if (isOwner()) navigate('/owner/dashboard');
    else navigate('/admin/dashboard');
  };

  return (
    <Box>
      <Navbar />

      {/* ---- Hero Section ---- */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 40%, #388e3c 70%, #ff8f00 100%)',
          color: 'white',
          minHeight: '92vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated background circles */}
        {[...Array(5)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)',
              width: [300, 200, 400, 150, 250][i],
              height: [300, 200, 400, 150, 250][i],
              top: ['10%', '60%', '-10%', '40%', '70%'][i],
              left: ['70%', '80%', '-5%', '50%', '-5%'][i],
              animation: `float${i} ${[6, 8, 7, 9, 5][i]}s ease-in-out infinite`,
              '@keyframes float0': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-20px)' },
              },
              '@keyframes float1': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(20px)' },
              },
              '@keyframes float2': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-15px)' },
              },
              '@keyframes float3': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(25px)' },
              },
              '@keyframes float4': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-10px)' },
              },
            }}
          />
        ))}

        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            {/* Left — Text */}
            <Grid item xs={12} md={7}>
              <Chip
                label="🌾 India's Farm Equipment Rental Platform"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  mb: 3,
                  fontWeight: 'bold',
                  backdropFilter: 'blur(4px)',
                }}
              />

              <Typography
                variant="h2"
                fontWeight="bold"
                gutterBottom
                sx={{
                  fontSize: { xs: '2.2rem', md: '3.2rem' },
                  lineHeight: 1.2,
                  textShadow: '0 2px 4px rgba(0,0,0,0.2)',
                }}
              >
                Rent Farm Equipment.
                <br />
                <Box component="span" color="#ffcc02">
                  Grow More.
                </Box>
                <br />
                Spend Less.
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  opacity: 0.9,
                  mb: 4,
                  fontWeight: 400,
                  maxWidth: 520,
                  lineHeight: 1.6,
                }}
              >
                AgriRent connects farmers who need equipment with owners
                who have it. Browse tractors, harvesters, sprayers and
                more — right in your district.
              </Typography>

              {/* CTA Buttons */}
              <Box display="flex" gap={2} flexWrap="wrap">
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  endIcon={<ArrowForwardOutlined />}
                  sx={{
                    bgcolor: '#ffcc02',
                    color: '#1b5e20',
                    fontWeight: 'bold',
                    px: 4,
                    py: 1.5,
                    fontSize: '1rem',
                    '&:hover': { bgcolor: '#ffc000' },
                  }}
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={(e) => {
                    e.preventDefault();
                    if (!isAuthenticated) {
                      navigate('/login');
                    } else {
                      navigate('/browse');
                    }
                  }}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.6)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    fontSize: '1rem',
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  }}
                >
                  {isAuthenticated ? 'Browse Equipment' : 'Browse Equipment'}
                </Button>
              </Box>

              {/* Stats */}
              <Box display="flex" gap={4} mt={5} flexWrap="wrap">
                {[
                  { value: '500+', label: 'Equipment Listed' },
                  { value: '1200+', label: 'Happy Farmers' },
                  { value: '50+', label: 'Districts Covered' },
                ].map((stat) => (
                  <Box key={stat.label}>
                    <Typography variant="h5" fontWeight="bold" color="#ffcc02">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {stat.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid>

            {/* Right — Visual */}
            <Grid item xs={12} md={5}
              sx={{ display: { xs: 'none', md: 'block' } }}
            >
              <Box
                sx={{
                  bgcolor: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 4,
                  p: 4,
                  border: '1px solid rgba(255,255,255,0.2)',
                  textAlign: 'center',
                }}
              >
                <AgricultureOutlined sx={{ fontSize: 100, opacity: 0.9 }} />
                <Typography variant="h5" fontWeight="bold" mt={2}>
                  Equipment Available Now
                </Typography>

                {/* Equipment category pills */}
                <Box display="flex" flexWrap="wrap"
                  gap={1} mt={3} justifyContent="center">
                  {['Tractor', 'Harvester', 'Sprayer',
                    'Irrigation', 'Seeder', 'More...'].map(cat => (
                      <Chip
                        key={cat}
                        label={cat}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.2)',
                          color: 'white',
                          fontWeight: 'bold',
                          cursor: 'pointer'
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          if (!isAuthenticated) navigate('/login');
                          else navigate('/browse');
                        }}
                      />
                    ))}
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ---- How It Works Section ---- */}
      <Box bgcolor="white" py={10}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              How AgriRent Works
            </Typography>
            <Typography color="text.secondary" maxWidth={500} mx="auto">
              Simple 4-step process to get the equipment you need
            </Typography>
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={6} md={3}>
              <StepCard
                number="1"
                title="Register"
                description="Create your free account as a Farmer or Equipment Owner"
                color="#2e7d32"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StepCard
                number="2"
                title="Browse"
                description="Search equipment by category, location and availability"
                color="#1565c0"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StepCard
                number="3"
                title="Request"
                description="Send a rental request with your preferred dates"
                color="#e65100"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StepCard
                number="4"
                title="Farm!"
                description="Owner approves — collect the equipment and get to work"
                color="#6a1b9a"
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ---- Features Section ---- */}
      <Box bgcolor="#f5f5f5" py={10}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Why Choose AgriRent?
            </Typography>
            <Typography color="text.secondary">
              Built for Indian farmers, by people who understand agriculture
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {[
              {
                icon: <SearchOutlined />,
                title: 'Easy Discovery',
                description:
                  'Find equipment near you by district, category and availability with powerful filters.',
                color: 'primary',
              },
              {
                icon: <HandshakeOutlined />,
                title: 'Trusted Owners',
                description:
                  'All equipment owners are verified by our admin team before listing.',
                color: 'success',
              },
              {
                icon: <SecurityOutlined />,
                title: 'Secure Platform',
                description:
                  'JWT-secured accounts, role-based access and safe rental transactions.',
                color: 'warning',
              },
              {
                icon: <VerifiedOutlined />,
                title: 'Status Tracking',
                description:
                  'Track every rental from request to return with real-time status updates.',
                color: 'info',
              },
              {
                icon: <GrassOutlined />,
                title: 'For Farmers',
                description:
                  'Access expensive equipment at a fraction of the purchase cost.',
                color: 'success',
              },
              {
                icon: <PrecisionManufacturingOutlined />,
                title: 'For Owners',
                description:
                  'Earn money from your equipment during off-season and idle periods.',
                color: 'warning',
              },
            ].map((feature) => (
              <Grid item xs={12} sm={6} md={4} key={feature.title}>
                <FeatureCard {...feature} />
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ---- CTA Section ---- */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #2e7d32, #1b5e20)',
          color: 'white',
          py: 10,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <StarOutlined sx={{ fontSize: 48, color: '#ffcc02', mb: 2 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Ready to Transform Your Farming?
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.85, mb: 4 }}>
            Join thousands of farmers already saving money with AgriRent
          </Typography>
          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                bgcolor: '#ffcc02',
                color: '#1b5e20',
                fontWeight: 'bold',
                px: 5,
                py: 1.5,
                '&:hover': { bgcolor: '#ffc000' },
              }}
            >
              Register as Farmer
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                borderColor: 'rgba(255,255,255,0.6)',
                color: 'white',
                px: 5,
                py: 1.5,
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              List Your Equipment
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ---- Footer ---- */}
      <Box bgcolor="#1b5e20" color="white" py={3} textAlign="center">
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          © 2026 AgriRent — Empowering Indian Farmers 🌾
        </Typography>
      </Box>
    </Box>
  );
};

export default LandingPage;