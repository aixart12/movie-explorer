import { Link, NavLink, Outlet } from 'react-router-dom';
import { Clapperboard, Search } from 'lucide-react';
export default function Shell() {
  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Clapperboard size={19} />
          </span>
          <span>
            FRAME<span className="brand-period">.</span>
          </span>
        </Link>
        <nav>
          <NavLink to="/" end>
            Discover
          </NavLink>
          <NavLink to="/people">People</NavLink>
          <NavLink to="/watchlist">Watchlist</NavLink>
        </nav>
        <Link
          className="top-search"
          to="/?focus=search"
          aria-label="Search films"
        >
          <Search size={18} />
          <span>Find a film</span>
        </Link>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <span>FRAME — A film journal</span>
        <span>Made for people who love the pictures.</span>
        <a href="http://localhost:5000/docs" target="_blank" rel="noreferrer">
          API documentation ↗
        </a>
      </footer>
    </div>
  );
}
