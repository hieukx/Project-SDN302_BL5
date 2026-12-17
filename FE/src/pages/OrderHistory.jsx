import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Container, Pagination, Spinner, Table } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { getMyOrders } from '../api/orderApi';
import { formatDateTime, formatPrice, getOrderStatus } from '../utils/format';

function OrderHistory() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showOrderSuccess, setShowOrderSuccess] = useState(Boolean(location.state?.ordered));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getMyOrders({ page, limit: 10 });
        if (active) {
          setOrders(res.data || []);
          setTotalPages(res.pagination?.totalPages || 1);
        }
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
  }, [page]);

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
      {showOrderSuccess && (
        <Alert
          variant="success"
          dismissible
          onClose={() => setShowOrderSuccess(false)}
        >
          Đặt hàng thành công! Đơn hàng của bạn đang chờ xử lý.
        </Alert>
      )}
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

      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <Pagination>
            <Pagination.Prev
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            />
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <Pagination.Item key={p} active={p === page} onClick={() => setPage(p)}>
                {p}
              </Pagination.Item>
            ))}
            <Pagination.Next
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            />
          </Pagination>
        </div>
      )}
    </Container>
  );
}

export default OrderHistory;
