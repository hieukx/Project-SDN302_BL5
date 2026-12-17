import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Container, Form, Pagination, Spinner } from 'react-bootstrap';
import { getAllOrders, updateOrderStatus } from '../api/orderApi';
import {
  formatDateTime,
  formatPrice,
  getOrderStatus,
  ORDER_NEXT_STATUS,
  ORDER_STATUS_OPTIONS,
} from '../utils/format';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page,
        limit: 10,
        ...(statusFilter ? { status: statusFilter } : {}),
      };
      const res = await getAllOrders(params);
      setOrders(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = async (order, nextStatus) => {
    if (
      nextStatus === 'cancelled' &&
      !window.confirm('Huỷ đơn hàng này? Tồn kho sẽ được hoàn lại.')
    ) {
      return;
    }
    try {
      setUpdatingId(order._id);
      setError('');
      setNotice('');
      const res = await updateOrderStatus(order._id, nextStatus);
      const updated = res.data;
      setOrders((prev) =>
        statusFilter && updated.status !== statusFilter
          ? prev.filter((item) => item._id !== order._id)
          : prev.map((item) => (item._id === order._id ? { ...item, status: updated.status } : item))
      );
      setNotice(`Đã cập nhật đơn #${order._id.slice(-6)} sang "${getOrderStatus(nextStatus).label}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật trạng thái thất bại.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1 className="h3 fw-bold mb-0">Quản lý đơn hàng</h1>
        <Form.Select
          style={{ maxWidth: '220px' }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {ORDER_STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Form.Select>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      ) : orders.length === 0 ? (
        <Alert variant="info">Không có đơn hàng nào.</Alert>
      ) : (
        orders.map((order) => {
          const status = getOrderStatus(order.status);
          const nextStatuses = ORDER_NEXT_STATUS[order.status] || [];
          return (
            <Card key={order._id} className="mb-3 shadow-sm">
              <Card.Header className="bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                <span>
                  Đơn <strong>#{order._id.slice(-6)}</strong> · {formatDateTime(order.createdAt)}
                  {order.user?.name && (
                    <span className="text-muted"> · KH: {order.user.name} ({order.user.email})</span>
                  )}
                </span>
                <Badge bg={status.badge}>{status.label}</Badge>
              </Card.Header>
              <Card.Body>
                <ul className="list-unstyled mb-2">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="d-flex justify-content-between small">
                      <span>
                        {item.name} ({item.size || '---'} / {item.color || '---'}) x{item.quantity}
                      </span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="small text-muted mb-2">
                  Giao đến: {order.shippingAddress} · SĐT: {order.phone}
                </div>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <span className="fw-bold">
                    Tổng: <span className="text-danger">{formatPrice(order.totalPrice)}</span>
                  </span>
                  <div className="d-flex gap-2">
                    {nextStatuses.map((next) => (
                      <Button
                        key={next}
                        size="sm"
                        variant={next === 'cancelled' ? 'outline-danger' : 'primary'}
                        disabled={updatingId === order._id}
                        onClick={() => handleUpdateStatus(order, next)}
                      >
                        {next === 'shipping' && 'Chuyển sang giao hàng'}
                        {next === 'completed' && 'Hoàn thành'}
                        {next === 'cancelled' && 'Huỷ đơn'}
                      </Button>
                    ))}
                    {nextStatuses.length === 0 && (
                      <span className="text-muted small">Không thể đổi trạng thái</span>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          );
        })
      )}

      {!loading && totalPages > 1 && (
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

export default AdminOrders;
