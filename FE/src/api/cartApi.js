import axiosInstance from './axiosInstance';

export async function getCart(signal) {
  const { data } = await axiosInstance.get('/cart', { signal });
  return data.data.items;
}

export async function addCartItem(productId, quantity, size, color) {
  const { data } = await axiosInstance.post('/cart', { productId, quantity, size, color });
  return data.data.items;
}

export async function updateCartItem(itemId, quantity) {
  const { data } = await axiosInstance.put(`/cart/${itemId}`, { quantity });
  return data.data.items;
}

export async function deleteCartItem(itemId) {
  const { data } = await axiosInstance.delete(`/cart/${itemId}`);
  return data.data.items;
}
