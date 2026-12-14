import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Container, Spinner, Table } from 'react-bootstrap';
import { getMyOrders } from '../api/orderApi';
import { formatDateTime, formatPrice, getOrderStatus } from '../utils/format';

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getMyOrders();
        if (active) setOrders(res.data || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Không thể tải đơn hàng.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h1 className="h3 fw-bold mb-4">Đơn hàng của tôi</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      {!error && orders.length === 0 && <Alert variant="info">Bạn chưa có đơn hàng nào.</Alert>}

      {orders.map((order) => {
        const status = getOrderStatus(order.status);
        return (
          <Card key={order._id} className="mb-3 shadow-sm">
            <Card.Header className="bg-white d-flex flex-wrap justify-content-between gap-2">
              <span>
                Đơn <strong>#{order._id.slice(-6)}</strong> · {formatDateTime(order.createdAt)}
              </span>
              <Badge bg={status.badge}>{status.label}</Badge>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table size="sm" bordered className="mb-2">
                  <thead className="table-light">
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Size / Màu</th>
                      <th className="text-end">SL</th>
                      <th className="text-end">Giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.name}</td>
                        <td>
                          {item.size || '---'} / {item.color || '---'}
                        </td>
                        <td className="text-end">{item.quantity}</td>
                        <td className="text-end">{formatPrice(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <div className="small text-muted">
                Giao đến: {order.shippingAddress} · SĐT: {order.phone}
              </div>
              <div className="text-end fw-bold mt-2">
                Tổng: <span className="text-danger">{formatPrice(order.totalPrice)}</span>
              </div>
            </Card.Body>
          </Card>
        );
      })}
    </Container>
  );
}

export default OrderHistory;
