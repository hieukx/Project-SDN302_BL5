import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Col,
  Container,
  Form,
  Image,
  Row,
  Spinner,
} from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProductById } from '../api/productApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  formatPrice,
  getCategoryLabel,
  getImageUrl,
  PLACEHOLDER_IMAGE,
} from '../utils/format';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { addToCart, canUseCart, loading: cartLoading, saving } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState('');
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError('');
        setAddedMessage('');
        setCartError('');
        const res = await getProductById(id);
        if (active) {
          const data = res.data;
          setProduct(data);
          setSelectedImage(data.images?.[0] || '');
          setSelectedSize(data.sizes?.[0] || '');
          setSelectedColor(data.colors?.[0] || '');
          setQuantity(1);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDetail();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;

    const signIn = () => navigate('/login', { state: { from: `/products/${id}` } });
    if (!isAuthenticated) {
      signIn();
      return;
    }

    setAddedMessage('');
    setCartError('');
    if (!canUseCart) {
      setCartError('Giỏ hàng dành cho tài khoản khách hàng.');
      return;
    }

    try {
      await addToCart(product._id, quantity, selectedSize, selectedColor);
      setAddedMessage('Đã thêm sản phẩm vào giỏ hàng.');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        signIn();
        return;
      }
      setCartError(err.response?.data?.message || err.message || 'Không thể thêm sản phẩm vào giỏ.');
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Đang tải...</span>
        </Spinner>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error || 'Không tìm thấy sản phẩm.'}</Alert>
        <Button as={Link} to="/products" variant="secondary">
          Quay lại danh sách sản phẩm
        </Button>
      </Container>
    );
  }

  const images = product.images?.length ? product.images : [''];

  return (
    <Container className="py-4">
      <Breadcrumb className="mb-4">
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>
          Trang chủ
        </Breadcrumb.Item>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/products' }}>
          Sản phẩm
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{product.name}</Breadcrumb.Item>
      </Breadcrumb>

      <Row className="g-4">
        <Col md={6}>
          <div className="border rounded p-2 bg-white text-center mb-3">
            <Image
              src={getImageUrl(selectedImage)}
              alt={product.name}
              fluid
              style={{ maxHeight: '450px', objectFit: 'contain' }}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
            />
          </div>

          {images.length > 1 && (
            <div className="d-flex gap-2 flex-wrap">
              {images.map((img, index) => (
                <Image
                  key={index}
                  src={getImageUrl(img)}
                  alt={`${product.name} ${index + 1}`}
                  thumbnail
                  onClick={() => setSelectedImage(img)}
                  style={{
                    width: '75px',
                    height: '75px',
                    objectFit: 'cover',
                    cursor: 'pointer',
                    borderColor: selectedImage === img ? '#0d6efd' : undefined,
                  }}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                />
              ))}
            </div>
          )}
        </Col>

        <Col md={6}>
          <div className="mb-2">
            <Badge bg="secondary" className="me-2">
              {getCategoryLabel(product.category)}
            </Badge>
            {product.stock > 0 ? (
              <Badge bg="success">Còn hàng ({product.stock})</Badge>
            ) : (
              <Badge bg="danger">Hết hàng</Badge>
            )}
          </div>

          <h1 className="h2 fw-bold mb-3">{product.name}</h1>
          <p className="fs-3 text-danger fw-bold mb-3">{formatPrice(product.price)}</p>

          <p className="text-muted mb-4">
            {product.description || 'Chưa có mô tả cho sản phẩm này.'}
          </p>

          {product.sizes?.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Kích cỡ</Form.Label>
              <div className="d-flex gap-2 flex-wrap">
                {product.sizes.map((sz) => (
                  <Button
                    key={sz}
                    variant={selectedSize === sz ? 'dark' : 'outline-dark'}
                    size="sm"
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </Button>
                ))}
              </div>
            </Form.Group>
          )}

          {product.colors?.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Màu sắc</Form.Label>
              <div className="d-flex gap-2 flex-wrap">
                {product.colors.map((clr) => (
                  <Button
                    key={clr}
                    variant={selectedColor === clr ? 'dark' : 'outline-dark'}
                    size="sm"
                    onClick={() => setSelectedColor(clr)}
                  >
                    {clr}
                  </Button>
                ))}
              </div>
            </Form.Group>
          )}

          <Form.Group className="mb-4" style={{ maxWidth: '140px' }} controlId="productQuantity">
            <Form.Label className="fw-semibold">Số lượng</Form.Label>
            <Form.Control
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={quantity}
              disabled={product.stock <= 0}
              onChange={(e) => {
                const val = Math.max(1, Math.min(product.stock || 1, Math.trunc(Number(e.target.value)) || 1));
                setQuantity(val);
              }}
            />
          </Form.Group>

          {addedMessage && (
            <Alert variant="success" dismissible onClose={() => setAddedMessage('')}>
              {addedMessage} <Alert.Link as={Link} to="/cart">Xem giỏ hàng</Alert.Link>
            </Alert>
          )}

          {cartError && (
            <Alert variant="danger" dismissible onClose={() => setCartError('')}>
              {cartError}
            </Alert>
          )}

          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant="primary"
              size="lg"
              disabled={product.stock <= 0 || cartLoading || saving}
              onClick={handleAddToCart}
            >
              {saving ? 'Đang cập nhật giỏ hàng…' : 'Thêm vào giỏ hàng'}
            </Button>
            <Button as={Link} to="/products" variant="outline-secondary" size="lg">
              Quay lại
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default ProductDetail;
