import api from './axios';

/** GET /api/products - with optional query params */
export const getProducts = (params) => api.get('/products', { params });

/** GET /api/products/:id */
export const getProductById = (id) => api.get(`/products/${id}`);

/** POST /api/products */
export const createProduct = (data) => api.post('/products', data);

/** PUT /api/products/:id */
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);

/** DELETE /api/products/:id */
export const deleteProduct = (id) => api.delete(`/products/${id}`);

/** GET /api/products/stats */
export const getDashboardStats = () => api.get('/products/stats');

/** POST /api/products/upload - file upload */
export const uploadFile = (formData) =>
  api.post('/products/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

/** GET /api/products/export/csv */
export const exportCsv = () =>
  api.get('/products/export/csv', { responseType: 'blob' });
