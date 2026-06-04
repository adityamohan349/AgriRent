import api from './api';

const paymentService = {
  // Create Razorpay order
  createOrder: async (rentalRequestId, farmerId) => {
    const response = await api.post('/payment/create-order', {
      rentalRequestId,
      farmerId,
    });
    return response.data;
  },

  // Verify payment after success
  verifyPayment: async (paymentData) => {
    const response = await api.post('/payment/verify', paymentData);
    return response.data;
  },

  // Get farmer payment history
  getFarmerPayments: async (farmerId) => {
    const response = await api.get(`/payment/farmer/${farmerId}`);
    return response.data;
  },

  // Get payment for specific rental
  getByRentalRequest: async (rentalRequestId) => {
    const response = await api.get(
      `/payment/rental/${rentalRequestId}`
    );
    return response.data;
  },
};

export default paymentService;