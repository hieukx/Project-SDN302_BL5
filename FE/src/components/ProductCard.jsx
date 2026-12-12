import { Badge, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatPrice, getCategoryLabel, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/format';

function ProductCard({ product }) {
  const imageUrl = getImageUrl(product.images?.[0]);

  return (
    <Card className="h-100 shadow-sm">
      <Card.Img
        variant="top"
        src={imageUrl}
        alt={product.name}
        style={{ height: '220px', objectFit: 'cover' }}
        onError={(e) => {
          e.currentTarget.src = PLACEHOLDER_IMAGE;
        }}
      />
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <Badge bg="secondary">{getCategoryLabel(product.category)}</Badge>
          {product.stock > 0 ? (
            <Badge bg="success">Còn hàng</Badge>
          ) : (
            <Badge bg="danger">Hết hàng</Badge>
          )}
        </div>
        <Card.Title className="fs-6 text-truncate" title={product.name}>
          {product.name}
        </Card.Title>
        <Card.Text className="text-danger fw-bold mb-3">
          {formatPrice(product.price)}
        </Card.Text>
        <Button
          as={Link}
          to={`/products/${product._id}`}
          variant="outline-primary"
          className="mt-auto w-100"
        >
          Xem chi tiết
        </Button>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;
