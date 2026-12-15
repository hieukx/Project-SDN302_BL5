import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Container, Spinner, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { deleteProduct, getProducts } from '../api/productApi';
import { formatPrice, getCategoryLabel, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/format';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getProducts({ limit: 1000, sort: 'newest' });
      setProducts(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (product) => {
    if (!window.confirm(`Xoá sản phẩm "${product.name}"?`)) return;
    try {
      setNotice('');
      await deleteProduct(product._id);
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      setNotice(`Đã xoá sản phẩm "${product.name}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Xoá sản phẩm thất bại.');
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 fw-bold mb-0">Quản lý sản phẩm</h1>
        <Button as={Link} to="/admin/products/new" variant="primary">
          + Thêm sản phẩm
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      ) : (
        <div className="table-responsive">
          <Table bordered hover align="middle" className="bg-white">
            <thead className="table-light">
              <tr>
                <th>Ảnh</th>
                <th>Tên</th>
                <th>Danh mục</th>
                <th className="text-end">Giá</th>
                <th className="text-end">Tồn kho</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <img
                      src={getImageUrl(product.images?.[0])}
                      alt={product.name}
                      width={56}
                      height={56}
                      style={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                    />
                  </td>
                  <td>{product.name}</td>
                  <td>
                    <Badge bg="secondary">{getCategoryLabel(product.category)}</Badge>
                  </td>
                  <td className="text-end">{formatPrice(product.price)}</td>
                  <td className="text-end">{product.stock}</td>
                  <td className="text-end">
                    <Button
                      as={Link}
                      to={`/admin/products/${product._id}/edit`}
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                    >
                      Sửa
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(product)}
                    >
                      Xoá
                    </Button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    Chưa có sản phẩm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}
    </Container>
  );
}

export default AdminProducts;
