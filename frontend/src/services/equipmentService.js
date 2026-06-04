import api from './api';

const equipmentService = {
  // Get all equipment with optional filters
  getAll: async (filters = {}) => {
    // Only add params if they have values
    const params = new URLSearchParams();
    if (filters.isAvailable !== undefined && filters.isAvailable !== null)
        params.append('isAvailable', filters.isAvailable);
    if (filters.district && filters.district.trim() !== '')
        params.append('district', filters.district);

    // Only add ? if there are actual params
    const queryString = params.toString();
    const url = queryString ? `/equipment?${queryString}` : '/equipment';

    const response = await api.get(url);
    return response.data;
},

  // Get equipment by id
  getById: async (id) => {
    const response = await api.get(`/equipment/${id}`);
    return response.data;
  },
  // Get equipment by owner
  getByOwner: async (ownerId) => {
    const response = await api.get(`/equipment/owner/${ownerId}`);
    return response.data;
  },

  // Create equipment (Owner only)
  create: async (equipmentData) => {
    const response = await api.post('/equipment', equipmentData);
    return response.data;
  },

  // Update availability (Owner only)
  updateAvailability: async (id, isAvailable) => {
    const response = await api.put(
      `/equipment/${id}/availability`,
      isAvailable
    );
    return response.data;
  },
};

export default equipmentService;