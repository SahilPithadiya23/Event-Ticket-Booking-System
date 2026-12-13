
import api from './api';

const categoryService = {
  async getCategories({ signal } = {}) {
    const response = await api.get('/categories', { signal });
    return response.data.data ?? [];
  },

  async createCategory(categoryData) {
    const response = await api.post('/categories', {
      name: categoryData.name.trim(),
      description: categoryData.description.trim(),
    });

    return response.data.data;
  },
};

export default categoryService;
