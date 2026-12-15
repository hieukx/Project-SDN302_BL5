import { Badge, Button, Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function AppNavbar() {
  const { totalItems } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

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
            {isAdmin && (
              <NavDropdown title="Quản trị" id="admin-menu">
                <NavDropdown.Item as={Link} to="/admin/products">
                  Quản lý sản phẩm
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/orders">
                  Quản lý đơn hàng
                </NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>
          <Nav className="align-items-lg-center gap-lg-2">
            <Nav.Link as={NavLink} to="/cart" className="d-flex align-items-center gap-2">
              <span>Giỏ hàng</span>
              <Badge bg="primary" pill>
                {totalItems}
              </Badge>
            </Nav.Link>
            {isAuthenticated ? (
              <>
                <Nav.Link as={NavLink} to="/orders">
                  Đơn của tôi
                </Nav.Link>
                <NavDropdown title={user?.name || 'Tài khoản'} id="user-menu" align="end">
                  <NavDropdown.ItemText className="small text-muted">
                    {user?.email}
                  </NavDropdown.ItemText>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>Đăng xuất</NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Đăng nhập
                </Nav.Link>
                <Button as={Link} to="/register" size="sm" variant="outline-light">
                  Đăng ký
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
