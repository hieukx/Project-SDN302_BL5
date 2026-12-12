import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Container,
  Form,
  Pagination,
  Row,
  Spinner,
} from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import { CATEGORY_OPTIONS, normalizeText, SIZE_OPTIONS } from '../utils/format';

function Product() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '');
    setCategory(searchParams.get('category') || '');
    setSize(searchParams.get('size') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const currentPage = Number(searchParams.get('page')) || 1;
        const pageSize = 8;
        const kw = (searchParams.get('keyword') || '').trim();
        const cat = searchParams.get('category');
        const sz = searchParams.get('size');
        const minP = searchParams.get('minPrice');
        const maxP = searchParams.get('maxPrice');

        const params = {
          page: kw ? 1 : currentPage,
          limit: kw ? 1000 : pageSize,
          sort: searchParams.get('sort') || 'newest',
        };

        if (cat) params.category = cat;
        if (sz) params.size = sz;
        if (minP) params.minPrice = minP;
        if (maxP) params.maxPrice = maxP;

        const res = await getProducts(params);
        if (active) {
          if (kw) {
            const normalizedKw = normalizeText(kw);
            const filtered = (res.data || []).filter((item) => {
              const nameMatch = normalizeText(item.name).includes(normalizedKw);
              const descMatch = normalizeText(item.description).includes(normalizedKw);
              return nameMatch || descMatch;
            });
            const totalItems = filtered.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
            const safePage = Math.min(currentPage, totalPages);
            const start = (safePage - 1) * pageSize;

            setProducts(filtered.slice(start, start + pageSize));
            setPagination({
              currentPage: safePage,
              totalPages,
              totalItems,
            });
          } else {
            setProducts(res.data || []);
            setPagination(
              res.pagination || {
                currentPage: 1,
                totalPages: 1,
                totalItems: 0,
              }
            );
          }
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

    fetchProducts();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const applyFilters = (overrides = {}) => {
    const nextState = {
      keyword,
      category,
      size,
      minPrice,
      maxPrice,
      sort,
      page: 1,
      ...overrides,
    };

    const nextParams = {};
    if (nextState.keyword.trim()) nextParams.keyword = nextState.keyword.trim();
    if (nextState.category) nextParams.category = nextState.category;
    if (nextState.size) nextParams.size = nextState.size;
    if (nextState.minPrice !== '') nextParams.minPrice = nextState.minPrice;
    if (nextState.maxPrice !== '') nextParams.maxPrice = nextState.maxPrice;
    if (nextState.sort && nextState.sort !== 'newest') nextParams.sort = nextState.sort;
    if (nextState.page > 1) nextParams.page = String(nextState.page);

    setSearchParams(nextParams);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const currentKw = searchParams.get('keyword') || '';
      const currentMinP = searchParams.get('minPrice') || '';
      const currentMaxP = searchParams.get('maxPrice') || '';

      if (
        keyword.trim() !== currentKw ||
        minPrice !== currentMinP ||
        maxPrice !== currentMaxP
      ) {
        applyFilters({ page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword, minPrice, maxPrice]);

  const handleSubmit = (e) => {
    e.preventDefault();
    applyFilters({ page: 1 });
  };

  const handleReset = () => {
    setKeyword('');
    setCategory('');
    setSize('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    applyFilters({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Container className="py-4">
      <h1 className="h3 fw-bold mb-4">Danh sách sản phẩm</h1>

      <Row className="g-4">
        <Col lg={3}>
          <Card className="shadow-sm">
            <Card.Header className="fw-bold bg-white">Tìm kiếm & Lọc</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="filterKeyword">
                  <Form.Label>Từ khóa</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Tên hoặc mô tả..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="filterCategory">
                  <Form.Label>Danh mục</Form.Label>
                  <Form.Select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCategory(val);
                      applyFilters({ category: val, page: 1 });
                    }}
                  >
                    <option value="">Tất cả</option>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3" controlId="filterSize">
                  <Form.Label>Kích cỡ</Form.Label>
                  <Form.Select
                    value={size}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSize(val);
                      applyFilters({ size: val, page: 1 });
                    }}
                  >
                    <option value="">Tất cả</option>
                    {SIZE_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Khoảng giá (VNĐ)</Form.Label>
                  <Row className="g-2">
                    <Col>
                      <Form.Control
                        type="number"
                        min="0"
                        placeholder="Từ"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                      />
                    </Col>
                    <Col>
                      <Form.Control
                        type="number"
                        min={minPrice !== '' ? minPrice : 0}
                        placeholder="Đến"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                      />
                    </Col>
                  </Row>
                </Form.Group>

                <Form.Group className="mb-3" controlId="filterSort">
                  <Form.Label>Sắp xếp</Form.Label>
                  <Form.Select
                    value={sort}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSort(val);
                      applyFilters({ sort: val, page: 1 });
                    }}
                  >
                    <option value="newest">Mới nhất</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="price_asc">Giá tăng dần</option>
                    <option value="price_desc">Giá giảm dần</option>
                  </Form.Select>
                </Form.Group>

                <div className="d-grid">
                  <Button type="button" variant="outline-secondary" onClick={handleReset}>
                    Xóa bộ lọc
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={9}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">
              Tìm thấy <strong>{pagination.totalItems}</strong> sản phẩm
            </span>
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
            <Alert variant="info">Không tìm thấy sản phẩm phù hợp.</Alert>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <Row xs={1} sm={2} md={3} className="g-4">
                {products.map((product) => (
                  <Col key={product._id}>
                    <ProductCard product={product} />
                  </Col>
                ))}
              </Row>

              {pagination.totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <Pagination>
                    <Pagination.Prev
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                    />
                    {Array.from({ length: pagination.totalPages }, (_, idx) => idx + 1).map(
                      (pageNum) => (
                        <Pagination.Item
                          key={pageNum}
                          active={pageNum === pagination.currentPage}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Pagination.Item>
                      )
                    )}
                    <Pagination.Next
                      disabled={page >= pagination.totalPages}
                      onClick={() => handlePageChange(page + 1)}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
}

export default Product;
