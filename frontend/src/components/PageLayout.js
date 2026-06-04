import React from 'react';
import { Container, Box } from '@mui/material';
import Navbar from './Navbar';

const PageLayout = ({ children, maxWidth = 'lg' }) => {
  return (
    <Box minHeight="100vh" bgcolor="#f5f5f5">
      <Navbar />
      <Container maxWidth={maxWidth} sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  );
};

export default PageLayout;