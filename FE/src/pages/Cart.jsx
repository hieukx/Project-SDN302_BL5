import { useState } from 'react';
import { Alert, Button, Container, Image, Spinner, Table } from 'react-bootstrap';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, getImageUrl } from '../utils/format';

function Cart() {
  const { isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const {
    items, totalPrice, loading, saving, error, canUseCart,
    reloadCart, updateQuantity, removeFromCart,
  } = useCart();
  const [actionError, setActionError] = useState('');

  async function changeItem(change) {
    setActionError('');
    try {
      await change();
    } catch (err) {
      if (err.response?.status === 401) logout();
      setActionError(err.response?.data?.message || err.message || 'Không thể cập nhật giỏ hàng.');
    }
  }

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (!canUseCart) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Giỏ hàng dành cho tài khoản khách hàng.</Alert>
      </Container>
    );
  }

  const quantityByProduct = new Map();
  for (const { product, quantity } of items) {
    if (product) {
      quantityByProduct.set(product._id, (quantityByProduct.get(product._id) ?? 0) + quantity);
    }
  }

  return (
    <Container className="py-4">
      <h1 className="h3 fw-bold mb-4">Giỏ hàng</h1>
      {loading && <Spinner animation="border" role="status"><span className="visually-hidden">Đang tải giỏ hàng</span></Spinner>}
      {error && (
        <Alert variant="danger" className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <span>{error}</span>
          <div className="d-flex gap-2">
            <Button variant="outline-danger" size="sm" onClick={reloadCart}>Tải lại</Button>
            <Button variant="outline-secondary" size="sm" onClick={logout}>Đăng nhập lại</Button>
          </div>
        </Alert>
      )}
      {actionError && <Alert variant="danger" dismissible onClose={() => setActionError('')}>{actionError}</Alert>}
      {!loading && !error && items.length === 0 && (
        <Alert variant="info">Giỏ hàng của bạn đang trống.</Alert>
      )}
      {items.length > 0 && (
        <>
          <Table responsive hover align="middle">
            <thead className="table-light">
              <tr>
                <th scope="col">Sản phẩm</th>
                <th scope="col">Số lượng</th>
                <th scope="col" className="text-end">Đơn giá</th>
                <th scope="col" className="text-end">Thành tiền</th>
                <th scope="col"><span className="visually-hidden">Thao tác</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ _id, product, size, color, quantity }) => {
                const name = product?.name ?? 'Sản phẩm đã ngừng bán';
                const validVariant = product &&
                  (product.sizes.length ? product.sizes.includes(size) : !size) &&
                  (product.colors.length ? product.colors.includes(color) : !color);
                const productQuantity = quantityByProduct.get(product?._id);
                const canIncrease = validVariant && productQuantity < product.stock;
                const variant = [size && `Size ${size}`, color].filter(Boolean).join(' · ');
                const itemLabel = variant ? `${name}, ${variant}` : name;

                return (
                  <tr key={_id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        {product?.images?.[0] && (
                          <Image
                            src={getImageUrl(product.images[0])}
                            alt=""
                            width={56}
                            height={56}
                            rounded
                            style={{ objectFit: 'cover' }}
                          />
                        )}
                        <div>
                          {product ? <Link to={`/products/${product._id}`}>{name}</Link> : name}
                          {variant && <div className="small text-muted">{variant}</div>}
                          {product && !validVariant && <div className="small text-danger">Size hoặc màu đã ngừng bán</div>}
                          {product && productQuantity > product.stock && (
                            <div className="small text-danger">Chỉ còn {product.stock} sản phẩm</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-inline-flex align-items-center gap-2 text-nowrap">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          aria-label={`Giảm số lượng ${itemLabel}`}
                          disabled={saving || quantity <= 1}
                          onClick={() => changeItem(() => updateQuantity(_id, quantity - 1))}
                        >−</Button>
                        <span aria-live="polite">{quantity}</span>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          aria-label={`Tăng số lượng ${itemLabel}`}
                          disabled={saving || !canIncrease}
                          onClick={() => changeItem(() => updateQuantity(_id, quantity + 1))}
                        >+</Button>
                      </div>
                    </td>
                    <td className="text-end text-nowrap">{product ? formatPrice(product.price) : '—'}</td>
                    <td className="text-end text-nowrap">{product ? formatPrice(product.price * quantity) : '—'}</td>
                    <td className="text-end">
                      <Button
                        variant="outline-danger"
                        size="sm"
                        aria-label={`Xóa ${itemLabel} khỏi giỏ hàng`}
                        disabled={saving}
                        onClick={() => changeItem(() => removeFromCart(_id))}
                      >Xóa</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <Button as={Link} to="/products" variant="outline-secondary">Tiếp tục mua sắm</Button>
            <div className="text-end">
              <div className="fs-5 mb-2">
                Tổng tiền <strong className="text-danger">{formatPrice(totalPrice)}</strong>
              </div>
              <Button as={Link} to="/checkout" variant="primary" size="lg">
                Thanh toán
              </Button>
            </div>
          </div>
        </>
      )}
      {items.length === 0 && (
        <Button as={Link} to="/products" variant="outline-secondary">Tiếp tục mua sắm</Button>
      )}
    </Container>
  );
}

export default Cart;
