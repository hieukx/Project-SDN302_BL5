import { Navigate, Link, useLocation } from 'react-router-dom';
import { Alert, Button, Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

// Chặn user chưa đăng nhập, và (tuỳ chọn) chặn user không phải admin
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Bạn không có quyền truy cập trang này.</span>
          <Button as={Link} to="/" variant="outline-danger" size="sm">
            Về trang chủ
          </Button>
        </Alert>
      </Container>
    );
  }

  return children;
}

export default ProtectedRoute;
