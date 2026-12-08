import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-dot" />
          SwiftParcel
        </Link>

        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              {(user?.role === 'customer' || user?.role === 'admin') && (
                <>
                  <NavLink to="/book" className="nav-link">
                    Book Parcel
                  </NavLink>
                  <NavLink to="/my-parcels" className="nav-link">
                    My Parcels
                  </NavLink>
                </>
              )}
              {user?.role === 'agent' && (
                <NavLink to="/agent" className="nav-link">
                  Agent Panel
                </NavLink>
              )}
              {user?.role === 'admin' && (
                <NavLink to="/admin" className="nav-link">
                  Admin Panel
                </NavLink>
              )}
            </>
          ) : (
            <NavLink to="/" className="nav-link">
              Login / Register
            </NavLink>
          )}
        </nav>

        {isAuthenticated && (
          <div className="nav-user">
            <span className="user-pill">
              {user.name} <small>({user.role})</small>
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
