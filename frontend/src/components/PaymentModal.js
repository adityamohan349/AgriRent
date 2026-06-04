import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Typography, Box,
  Alert, CircularProgress, Divider, Chip
} from '@mui/material';
import {
  CurrencyRupeeOutlined, SecurityOutlined,
  PaymentOutlined
} from '@mui/icons-material';
import paymentService from '../services/paymentService';

const PaymentModal = ({
  open, onClose, onSuccess,
  rentalRequest, farmerId
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      // 1. Create order on backend
      const orderData = await paymentService.createOrder(
        rentalRequest.id,
        farmerId
      );

      // 2. Open Razorpay checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount * 100, // in paise
        currency: orderData.currency,
        name: 'AgriRent',
        description: `Rental: ${orderData.equipmentName}`,
        order_id: orderData.orderId,
        prefill: {
          name: orderData.farmerName,
          email: orderData.farmerEmail,
        },
        theme: {
          color: '#2e7d32', // AgriRent green
        },
        handler: async (response) => {
          // 3. Verify payment on backend
          try {
            await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            onSuccess();
            onClose();
          } catch (err) {
            setError('Payment verification failed. Contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (err) {
      setError(
        err.response?.data?.error || 'Failed to initiate payment.'
      );
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <PaymentOutlined color="primary" />
          <Typography variant="h6" fontWeight="bold">
            Complete Payment
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        )}

        {/* Payment Summary */}
        <Box bgcolor="grey.50" borderRadius={2} p={2} mb={2}>
          <Typography variant="subtitle2"
            color="text.secondary" gutterBottom>
            Payment Summary
          </Typography>

          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Equipment</Typography>
            <Typography variant="body2" fontWeight="bold">
              {rentalRequest?.equipmentName}
            </Typography>
          </Box>

          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Duration</Typography>
            <Typography variant="body2">
              {rentalRequest?.totalDays} days
            </Typography>
          </Box>

          <Divider sx={{ my: 1 }} />

          <Box display="flex" justifyContent="space-between">
            <Typography fontWeight="bold">Total Amount</Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              <CurrencyRupeeOutlined
                fontSize="small" color="success"
              />
              <Typography
                variant="h6"
                fontWeight="bold"
                color="success.main"
              >
                {rentalRequest?.totalPrice}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Payment Methods */}
        <Typography variant="body2"
          color="text.secondary" gutterBottom>
          Accepted payment methods:
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
          {['UPI', 'Cards', 'Net Banking', 'Wallets'].map(method => (
            <Chip
              key={method}
              label={method}
              size="small"
              variant="outlined"
              color="primary"
            />
          ))}
        </Box>

        {/* Security note */}
        <Box display="flex" alignItems="center" gap={1}>
          <SecurityOutlined
            fontSize="small" color="success"
          />
          <Typography variant="caption" color="text.secondary">
            Secured by Razorpay. Your payment info is safe.
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          fullWidth
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={handlePayment}
          variant="contained"
          color="success"
          fullWidth
          disabled={loading}
          startIcon={loading
            ? <CircularProgress size={16} color="inherit" />
            : <CurrencyRupeeOutlined />
          }
        >
          {loading ? 'Processing...' : `Pay ₹${rentalRequest?.totalPrice}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentModal;