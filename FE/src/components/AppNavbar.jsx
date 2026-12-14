import { Badge, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function AppNavbar() {
  const { totalItems } = useCart();
  const { isAuthenticated, logout } = useAuth();

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          Fashion Store
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>
              Trang chủ
            </Nav.Link>
            <Nav.Link as={NavLink} to="/products">
              Sản phẩm
            </Nav.Link>
          </Nav>
          <Nav>
            <Nav.Link as={NavLink} to="/cart" className="d-flex align-items-center gap-2">
              <span>Giỏ hàng</span>
              <Badge bg="primary" pill>
                {totalItems}
              </Badge>
            </Nav.Link>
            {isAuthenticated ? (
              <Nav.Link as="button" type="button" onClick={logout}>Đăng xuất</Nav.Link>
            ) : (
              <Nav.Link as={NavLink} to="/login">Đăng nhập</Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
