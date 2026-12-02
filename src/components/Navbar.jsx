import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

export function Navbar({ searchQuery, onSearchChange, favoritesCount }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const nextValue = e.target.value;
    onSearchChange(nextValue);
    if (location.pathname !== '/' && nextValue.trim() !== '') {
      navigate('/');
    }
  };

  const handleClear = () => {
    onSearchChange('');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand" onClick={() => onSearchChange('')}>
          <span className="brand-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm5 4.5v7l6-3.5-6-3.5z" />
            </svg>
          </span>
          <span className="brand-text">
            CINE<span className="brand-accent">-STREAM</span>
          </span>
        </NavLink>

        <div className="search-wrapper" role="search">
          <span className="search-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="Search movies by title..."
            aria-label="Search movies"
            value={searchQuery}
            onChange={handleInputChange}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Discover
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            <span>Favorites</span>
            <span className="nav-badge" aria-label={`${favoritesCount} saved`}>
              {favoritesCount}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
