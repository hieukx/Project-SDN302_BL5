export const CATEGORY_OPTIONS = [
  { value: 'ao', label: 'Áo' },
  { value: 'quan', label: 'Quần' },
  { value: 'vay', label: 'Váy' },
  { value: 'phu-kien', label: 'Phụ kiện' },
];

export const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL'];

export const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Chờ xử lý', badge: 'warning' },
  { value: 'shipping', label: 'Đang giao', badge: 'info' },
  { value: 'completed', label: 'Hoàn thành', badge: 'success' },
  { value: 'cancelled', label: 'Đã huỷ', badge: 'danger' },
];

// Trạng thái có thể chuyển tiếp, khớp với ALLOWED_STATUS_TRANSITIONS ở backend
export const ORDER_NEXT_STATUS = {
  pending: ['shipping', 'cancelled'],
  shipping: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export const getOrderStatus = (status) =>
  ORDER_STATUS_OPTIONS.find((item) => item.value === status) || {
    value: status,
    label: status || 'Không rõ',
    badge: 'secondary',
  };

export const formatDateTime = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleString('vi-VN');
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(price) || 0);
};

export const getCategoryLabel = (category) => {
  const found = CATEGORY_OPTIONS.find((item) => item.value === category);
  return found ? found.label : category || 'Khác';
};

export const PLACEHOLDER_IMAGE =
  'https://via.placeholder.com/400x400?text=No+Image';

export const getImageUrl = (path) => {
  if (!path) return PLACEHOLDER_IMAGE;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return path.startsWith('/') ? path : `/${path}`;
};
