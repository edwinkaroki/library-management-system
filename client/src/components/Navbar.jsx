import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function readAuthState() {
  const signedIn = Boolean(localStorage.getItem('token') || localStorage.getItem('accessToken'));
  let user = null;
  try { user = JSON.parse(localStorage.getItem('stacks-user') || 'null'); } catch { /* Ignore stale local profile data. */ }
  const name = typeof user?.name === 'string' ? user.name.trim().split(/\s+/)[0] : '';
  const emailName = typeof user?.email === 'string' ? user.email.split('@')[0].split(/[._-]/)[0] : '';
  const firstName = name || emailName || 'reader';
  const isHolidaySeason = new Date().getMonth() >= 10;
  const greeting = isHolidaySeason
    ? `Happy holidays, ${firstName}! What’s good? ☃`
    : `Good to see you, ${firstName}! What’s good? 📚`;
  return { signedIn, firstName, greeting };
}

export default function Navbar() {
  const { count } = useReadingList();
  const { isDark, toggleTheme } = useTheme();
  const [auth, setAuth] = useState(readAuthState);
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => setAuth(readAuthState());
    window.addEventListener('storage', update);
    window.addEventListener('stacks-auth-changed', update);
    return () => {
      window.removeEventListener('storage', update);
      window.removeEventListener('stacks-auth-changed', update);
    };
  }, []);

  function signOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('stacks-user');
    window.dispatchEvent(new Event('stacks-auth-changed'));
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark">S</span>
        <span>stacks<span className="brand-period">.</span></span>
      </Link>
      <span className={`header-note ${auth.signedIn ? 'is-greeting' : ''}`}>{auth.signedIn ? auth.greeting : 'A library for curious minds'}</span>
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" end>Catalog</NavLink>
        <NavLink to="/my-reading">My reading</NavLink>
        {auth.signedIn ? <NavLink to="/request-book">Request a book</NavLink> : <Link to="/login" state={{ from: { pathname: '/request-book' } }}>Request a book</Link>}
        <Link className="reading-count" to="/reading-list">
          Reading list <span>{count}</span>
        </Link>
        {auth.signedIn ? (
          <button className="nav-auth-button" onClick={signOut}>Sign out</button>
        ) : (
          <NavLink to="/login">Sign in</NavLink>
        )}
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <span className="theme-toggle-icon" aria-hidden="true">
            {isDark ? '✦' : '☾'}
          </span>
          <span className="theme-toggle-label">{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </nav>
    </header>
  );
}
