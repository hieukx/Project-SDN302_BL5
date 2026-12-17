import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, ListGroup, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

function Checkout() {
  const { items, totalPrice, reloadCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shippingAddress: user?.address || '',
    phone: user?.phone || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasUnavailableItem = items.some((item) => !item.product);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      shippingAddress: prev.shippingAddress || user.address || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasUnavailableItem) {
      setError('Giỏ hàng có sản phẩm đã ngừng bán. Vui lòng xóa khỏi giỏ trước khi đặt hàng.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await createOrder({
        shippingAddress: form.shippingAddress.trim(),
        phone: form.phone.trim(),
      });
      reloadCart();
      navigate('/orders', { replace: true, state: { ordered: true } });
    } catch (err) {
      const data = err.response?.data;
      const detail = data?.errors ? Object.values(data.errors).join(' ') : '';
      setError(detail || data?.message || 'Đặt hàng thất bại.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container className="py-5">
        <Alert variant="info">
          Giỏ hàng trống, không thể đặt hàng. <Link to="/products">Tiếp tục mua sắm</Link>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h1 className="h3 fw-bold mb-4">Đặt hàng</h1>
      <Row className="g-4">
        <Col lg={7}>
          <Card className="shadow-sm">
            <Card.Header className="bg-white fw-bold">Thông tin giao hàng</Card.Header>
            <Card.Body>
              {hasUnavailableItem && (
                <Alert variant="warning">
                  Giỏ hàng có sản phẩm đã ngừng bán. Vui lòng{' '}
                  <Alert.Link as={Link} to="/cart">
                    quay lại giỏ hàng
                  </Alert.Link>{' '}
                  để xóa trước khi đặt hàng.
                </Alert>
              )}
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="checkoutAddress">
                  <Form.Label>Địa chỉ giao hàng</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="shippingAddress"
                    value={form.shippingAddress}
                    onChange={handleChange}
                    minLength={5}
                    maxLength={300}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-4" controlId="checkoutPhone">
                  <Form.Label>Số điện thoại</Form.Label>
                  <Form.Control
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="VD: 0901234567"
                    pattern="^(0|\+84)[0-9]{8,10}$"
                    required
                  />
                </Form.Group>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading || hasUnavailableItem}
                >
                  {loading ? 'Đang đặt hàng...' : 'Xác nhận đặt hàng'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="shadow-sm">
            <Card.Header className="bg-white fw-bold">Đơn hàng của bạn</Card.Header>
            <ListGroup variant="flush">
              {items.map((item) => (
                <ListGroup.Item
                  key={item._id}
                  className="d-flex justify-content-between"
                >
                  <span>
                    {item.product?.name ?? 'Sản phẩm đã ngừng bán'}{' '}
                    <small className="text-muted">x{item.quantity}</small>
                  </span>
                  <span>{formatPrice((item.product?.price ?? 0) * item.quantity)}</span>
                </ListGroup.Item>
              ))}
              <ListGroup.Item className="d-flex justify-content-between fw-bold">
                <span>Tổng cộng</span>
                <span className="text-danger">{formatPrice(totalPrice)}</span>
              </ListGroup.Item>
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Checkout;
