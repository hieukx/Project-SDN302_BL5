import axiosInstance from './axiosInstance';

// Backend auth do bạn Cường phụ trách (/api/auth/*).
// Response dự kiến: { message, data: { user, token } }
export const loginApi = async (credentials) => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};

export const registerApi = async (payload) => {
  const response = await axiosInstance.post('/auth/register', payload);
  return response.data;
};

export const getMeApi = async () => {
  const response = await axiosInstance.get('/auth/me');
  return response.data;
};
