import api from './api';

const userService = {
  // Get all users (Admin)
  getAll: async (role = '') => {
    const url = role ? `/users?role=${role}` : '/users';
    const response = await api.get(url);
    return response.data;
  },

  // Get unverified owners (Admin)
  getUnverifiedOwners: async () => {
    const response = await api.get('/users/unverified-owners');
    return response.data;
  },

  // Verify owner (Admin)
  verifyOwner: async (id) => {
    const response = await api.put(`/users/${id}/verify`);
    return response.data;
  },
};

export default userService;