import { Alert, Button, Container, Form, Image, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/format';

function Cart() {
  const { cartItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <Container className="py-5">
        <Alert variant="info" className="d-flex justify-content-between align-items-center">
          <span>Giỏ hàng của bạn đang trống.</span>
          <Button as={Link} to="/products" variant="primary" size="sm">
            Mua sắm ngay
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h1 className="h3 fw-bold mb-4">Giỏ hàng</h1>

      <Table responsive bordered hover align="middle" className="bg-white">
        <thead className="table-light">
          <tr>
            <th>Sản phẩm</th>
            <th>Size / Màu</th>
            <th style={{ width: '140px' }}>Số lượng</th>
            <th className="text-end">Đơn giá</th>
            <th className="text-end">Thành tiền</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {cartItems.map((item) => {
            const key = `${item.productId}-${item.size}-${item.color}`;
            return (
              <tr key={key}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <Image
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      width={60}
                      height={60}
                      style={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                    />
                    <Link to={`/products/${item.productId}`} className="text-decoration-none">
                      {item.name}
                    </Link>
                  </div>
                </td>
                <td>
                  {item.size || '---'} / {item.color || '---'}
                </td>
                <td>
                  <Form.Control
                    type="number"
                    min={1}
                    max={item.stock || undefined}
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(
                        item.productId,
                        item.size,
                        item.color,
                        Number(e.target.value) || 1
                      )
                    }
                  />
                </td>
                <td className="text-end">{formatPrice(item.price)}</td>
                <td className="text-end fw-bold">{formatPrice(item.price * item.quantity)}</td>
                <td className="text-end">
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => removeFromCart(item.productId, item.size, item.color)}
                  >
                    Xoá
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <Button variant="outline-secondary" onClick={clearCart}>
          Xoá toàn bộ giỏ hàng
        </Button>
        <div className="text-end">
          <div className="fs-5 mb-2">
            Tổng cộng: <span className="text-danger fw-bold">{formatPrice(totalPrice)}</span>
          </div>
          <Button variant="primary" size="lg" onClick={handleCheckout}>
            Tiến hành đặt hàng
          </Button>
        </div>
      </div>
    </Container>
  );
}

export default Cart;
