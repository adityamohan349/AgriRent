import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const SummaryCard = ({ title, value, icon, color, subtitle }) => {
  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 3,
        borderLeft: `4px solid`,
        borderLeftColor: `${color}.main`,
        transition: 'transform 0.2s',
        '&:hover': { transform: 'translateY(-2px)' },
      }}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold" color={`${color}.main`}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            bgcolor={`${color}.50`}
            borderRadius="50%"
            width={56}
            height={56}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            {React.cloneElement(icon, {
              sx: { fontSize: 28, color: `${color}.main` }
            })}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;