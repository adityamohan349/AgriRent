import React from 'react';
import {
  Card, CardContent, CardMedia, CardActions,
  Typography, Button, Chip, Box
} from '@mui/material';
import {
  LocationOnOutlined, CurrencyRupeeOutlined,
  CheckCircleOutlined, CancelOutlined
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const EquipmentCard = ({ equipment }) => {
  const navigate = useNavigate();

  return (
    <Card
      elevation={2}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6,
        },
      }}
    >
      {/* Equipment Image */}
      <CardMedia
        component="img"
        height="180"
        image={equipment.imageUrl || 'https://placehold.co/400x180?text=No+Image'}
        alt={equipment.name}
        sx={{ objectFit: 'cover' }}
      />

      <CardContent sx={{ flexGrow: 1 }}>
        {/* Category chip */}
        <Chip
          label={equipment.category}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ mb: 1 }}
        />

        {/* Name */}
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {equipment.name}
        </Typography>

        {/* Description */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {equipment.description}
        </Typography>

        {/* Price */}
        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
          <CurrencyRupeeOutlined
            fontSize="small" color="success"
          />
          <Typography variant="h6" color="success.main" fontWeight="bold">
            {equipment.pricePerDay}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            / day
          </Typography>
        </Box>

        {/* Location */}
        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
          <LocationOnOutlined fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            {equipment.district}, {equipment.state}
          </Typography>
        </Box>

        {/* Owner */}
        <Typography variant="body2" color="text.secondary">
          Owner: <strong>{equipment.ownerName || 'Unknown'}</strong>
        </Typography>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        {/* Availability badge */}
        <Box display="flex" alignItems="center" gap={0.5} flexGrow={1}>
          {equipment.isAvailable
            ? <><CheckCircleOutlined fontSize="small" color="success" />
                <Typography variant="body2" color="success.main">
                  Available
                </Typography></>
            : <><CancelOutlined fontSize="small" color="error" />
                <Typography variant="body2" color="error">
                  Not Available
                </Typography></>
          }
        </Box>

        <Button
          variant="contained"
          size="small"
          onClick={() => navigate(`/equipment/${equipment.id}`)}
        >
          View Details
        </Button>
      </CardActions>
    </Card>
  );
};

export default EquipmentCard;