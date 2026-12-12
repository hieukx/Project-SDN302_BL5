import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Row, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import { CATEGORY_OPTIONS } from '../utils/format';

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchFeatured = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getProducts({ limit: 8, sort: 'newest' });
        if (active) {
          setProducts(res.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Không thể tải danh sách sản phẩm.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="bg-light py-5 border-bottom">
        <Container className="text-center py-4">
          <h1 className="display-5 fw-bold mb-3">Chào mừng đến với Fashion Store</h1>
          <p className="lead text-muted mb-4">
            Khám phá bộ sưu tập thời trang mới nhất với nhiều mẫu mã đa dạng và giá cả hợp lý.
          </p>
          <Button as={Link} to="/products" variant="primary" size="lg">
            Xem tất cả sản phẩm
          </Button>
        </Container>
      </section>

      <Container className="py-5">
        <h2 className="h4 fw-bold mb-3">Danh mục sản phẩm</h2>
        <Row xs={2} md={4} className="g-3 mb-5">
          {CATEGORY_OPTIONS.map((cat) => (
            <Col key={cat.value}>
              <Card
                as={Link}
                to={`/products?category=${cat.value}`}
                className="text-decoration-none text-dark text-center shadow-sm h-100"
              >
                <Card.Body className="py-4">
                  <Card.Title className="mb-0 fs-5">{cat.label}</Card.Title>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Sản phẩm mới nhất</h2>
          <Button as={Link} to="/products" variant="link" className="text-decoration-none">
            Xem thêm &rarr;
          </Button>
        </div>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Đang tải...</span>
            </Spinner>
          </div>
        )}

        {error && <Alert variant="danger">{error}</Alert>}

        {!loading && !error && products.length === 0 && (
          <Alert variant="info">Chưa có sản phẩm nào.</Alert>
        )}

        {!loading && !error && products.length > 0 && (
          <Row xs={1} sm={2} md={3} lg={4} className="g-4">
            {products.map((product) => (
              <Col key={product._id}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}

export default Home;
