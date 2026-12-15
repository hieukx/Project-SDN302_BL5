import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProduct, getProductById, updateProduct } from '../api/productApi';
import { CATEGORY_OPTIONS, SIZE_OPTIONS } from '../utils/format';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'ao',
  stock: '',
  sizes: [],
  colors: [],
  images: [],
};

function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [colorInput, setColorInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    const fetchDetail = async () => {
      try {
        const res = await getProductById(id);
        if (active && res.data) {
          const p = res.data;
          setForm({
            name: p.name || '',
            description: p.description || '',
            price: p.price ?? '',
            category: p.category || 'ao',
            stock: p.stock ?? '',
            sizes: p.sizes || [],
            colors: p.colors || [],
            images: p.images || [],
          });
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Không thể tải sản phẩm.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDetail();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleSize = (size) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const addColor = () => {
    const value = colorInput.trim();
    if (!value || form.colors.includes(value)) return;
    setForm((prev) => ({ ...prev, colors: [...prev.colors, value] }));
    setColorInput('');
  };

  const removeColor = (color) => {
    setForm((prev) => ({ ...prev, colors: prev.colors.filter((c) => c !== color) }));
  };

  const addImage = () => {
    const value = imageInput.trim();
    if (!value || form.images.includes(value)) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, value] }));
    setImageInput('');
  };

  const removeImage = (img) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((i) => i !== img) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setFieldErrors({});
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        stock: Number(form.stock),
        sizes: form.sizes,
        colors: form.colors,
        images: form.images,
      };
      if (isEdit) {
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }
      navigate('/admin/products');
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || 'Lưu sản phẩm thất bại.');
      if (data?.errors) setFieldErrors(data.errors);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  const renderError = (field) =>
    fieldErrors[field] ? <div className="text-danger small mt-1">{fieldErrors[field]}</div> : null;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 fw-bold mb-0">
          {isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        </h1>
        <Button as={Link} to="/admin/products" variant="outline-secondary">
          Quay lại
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="shadow-sm">
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Col md={8}>
                <Form.Group controlId="productName">
                  <Form.Label>Tên sản phẩm</Form.Label>
                  <Form.Control
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  {renderError('name')}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="productCategory">
                  <Form.Label>Danh mục</Form.Label>
                  <Form.Select name="category" value={form.category} onChange={handleChange}>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </Form.Select>
                  {renderError('category')}
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group controlId="productPrice">
                  <Form.Label>Giá (VNĐ)</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                  {renderError('price')}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="productStock">
                  <Form.Label>Tồn kho</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                  {renderError('stock')}
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group controlId="productDescription">
                  <Form.Label>Mô tả</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Label>Kích cỡ</Form.Label>
                <div className="d-flex gap-2 flex-wrap">
                  {SIZE_OPTIONS.map((size) => (
                    <Button
                      key={size}
                      type="button"
                      size="sm"
                      variant={form.sizes.includes(size) ? 'dark' : 'outline-dark'}
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </Col>

              <Col xs={12}>
                <Form.Label>Màu sắc</Form.Label>
                <div className="d-flex gap-2 mb-2">
                  <Form.Control
                    placeholder="Nhập tên màu rồi bấm Thêm"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addColor();
                      }
                    }}
                  />
                  <Button type="button" variant="outline-secondary" onClick={addColor}>
                    Thêm
                  </Button>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  {form.colors.map((color) => (
                    <Button
                      key={color}
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => removeColor(color)}
                      title="Bấm để xoá"
                    >
                      {color} ×
                    </Button>
                  ))}
                </div>
              </Col>

              <Col xs={12}>
                <Form.Label>Ảnh (URL)</Form.Label>
                <div className="d-flex gap-2 mb-2">
                  <Form.Control
                    placeholder="https://..."
                    value={imageInput}
                    onChange={(e) => setImageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addImage();
                      }
                    }}
                  />
                  <Button type="button" variant="outline-secondary" onClick={addImage}>
                    Thêm
                  </Button>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  {form.images.map((img) => (
                    <div key={img} className="position-relative">
                      <img
                        src={img}
                        alt="product"
                        width={80}
                        height={80}
                        style={{ objectFit: 'cover', borderRadius: 4 }}
                      />
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        className="position-absolute top-0 end-0"
                        onClick={() => removeImage(img)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>

            <div className="mt-4 d-flex gap-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
              </Button>
              <Button as={Link} to="/admin/products" variant="outline-secondary">
                Huỷ
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProductForm;
