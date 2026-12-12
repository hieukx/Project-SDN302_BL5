export const CATEGORY_OPTIONS = [
  { value: 'ao', label: 'Áo' },
  { value: 'quan', label: 'Quần' },
  { value: 'vay', label: 'Váy' },
  { value: 'phu-kien', label: 'Phụ kiện' },
];

export const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL'];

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

export const normalizeText = (text = '') => {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
};
