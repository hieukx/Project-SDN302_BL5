import { Container } from 'react-bootstrap';

function Footer() {
  return (
    <footer className="bg-dark text-light py-3 mt-auto">
      <Container className="text-center">
        <small>&copy; {new Date().getFullYear()} Fashion Store. All rights reserved.</small>
      </Container>
    </footer>
  );
}

export default Footer;
