import { Navigate, useLocation } from 'react-router-dom';
import { Alert, Container } from 'react-bootstrap';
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
        <Alert variant="danger">Bạn không có quyền truy cập trang này.</Alert>
      </Container>
    );
  }

  return children;
}

export default ProtectedRoute;
