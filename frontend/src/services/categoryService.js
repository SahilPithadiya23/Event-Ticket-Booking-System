
import api from './api';

const categoryService = {
  async getCategories({ signal } = {}) {
    const response = await api.get('/categories', { signal });
    return response.data.data ?? [];
  },
};

export default categoryService;
