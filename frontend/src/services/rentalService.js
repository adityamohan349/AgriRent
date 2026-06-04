import api from './api';

const rentalService = {
  // Create rental request (Farmer)
  create: async (rentalData) => {
    const response = await api.post('/rentalrequest', rentalData);
    return response.data;
  },

  // Get farmer's requests
  getByFarmer: async (farmerId) => {
    const response = await api.get(`/rentalrequest/farmer/${farmerId}`);
    return response.data;
  },

  // Get owner's requests
  getByOwner: async (ownerId) => {
    const response = await api.get(`/rentalrequest/owner/${ownerId}`);
    return response.data;
  },

  // Approve request (Owner)
  approve: async (id, ownerNote) => {
    const response = await api.put(`/rentalrequest/${id}/approve`, ownerNote);
    return response.data;
  },

  // Reject request (Owner)
  reject: async (id, ownerNote) => {
    const response = await api.put(`/rentalrequest/${id}/reject`, ownerNote);
    return response.data;
  },

  // Cancel request (Farmer)
  cancel: async (id) => {
    const response = await api.put(`/rentalrequest/${id}/cancel`);
    return response.data;
  },
  // Mark as Active (Owner)
  markAsActive: async (id) => {
    const response = await api.put(
      `/rentalrequest/${id}/active`
    );
    return response.data;
  },

  // Mark as Returned (Owner)
  markAsReturned: async (id) => {
    const response = await api.put(
      `/rentalrequest/${id}/returned`
    );
    return response.data;
  },
};

export default rentalService;