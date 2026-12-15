import axiosInstance from './axiosInstance';

export const createOrder = async (payload) => {
  const response = await axiosInstance.post('/orders', payload);
  return response.data;
};

export const getMyOrders = async (params = {}) => {
  const response = await axiosInstance.get('/orders/my', { params });
  return response.data;
};

export const getAllOrders = async (params = {}) => {
  const response = await axiosInstance.get('/orders', { params });
  return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
  const response = await axiosInstance.put(`/orders/${orderId}/status`, { status });
  return response.data;
};
