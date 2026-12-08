import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function BrandMark() {
  return (
    <Link className="landing-brand" to="/" aria-label="Pahonch home">
      <span className="landing-brand-icon" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="m20 3 15 8.5v17L20 37 5 28.5v-17L20 3Z" fill="#F26A21" />
          <path d="m5.8 11.8 14.2 8.1 14.2-8.1M20 20v16" stroke="white" strokeWidth="2" />
          <path d="m13 7 15 8.5v6.2L13 13.2V7Z" fill="#FFB27F" />
        </svg>
      </span>
      <span className="landing-brand-copy">
        <span className="landing-brand-gujarati" lang="gu">પહોંચ</span>
        <span className="landing-brand-english">Pahonch</span>
      </span>
    </Link>
  );
}

function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const dashboardPath = user?.role === 'admin'
    ? '/admin'
    : user?.role === 'agent'
      ? '/agent'
      : '/my-parcels';
  const bookPath = !isAuthenticated
    ? '/login?redirect=%2Fbook'
    : user?.role === 'agent'
      ? '/agent'
      : '/book';
  const trackPath = !isAuthenticated
    ? '/login?redirect=%2Fmy-parcels'
    : user?.role === 'agent'
      ? '/agent'
      : '/my-parcels';

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="landing-header">
      <div className="landing-nav">
        <BrandMark />
        <button
          type="button"
          className="landing-menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="landing-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav
          id="landing-navigation"
          className={`landing-nav-links${menuOpen ? ' is-open' : ''}`}
          aria-label="Main navigation"
        >
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <Link to={trackPath} onClick={closeMenu}>Track</Link>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
          <div className="landing-mobile-actions">
            <Link className="landing-login-link" to={isAuthenticated ? dashboardPath : '/login'} onClick={closeMenu}>
              {isAuthenticated ? 'My account' : 'Login'}
            </Link>
            <Link className="landing-book-link" to={bookPath} onClick={closeMenu}>
              {isAuthenticated && user?.role === 'agent' ? 'Agent panel' : 'Book Now'} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </nav>
        <div className="landing-nav-actions">
          <Link className="landing-login-link" to={isAuthenticated ? dashboardPath : '/login'}>
            {isAuthenticated ? 'My account' : 'Login'}
          </Link>
          <Link className="landing-book-link" to={bookPath}>
            {isAuthenticated && user?.role === 'agent' ? 'Agent panel' : 'Book Now'} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default LandingNavbar;
