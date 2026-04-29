import { Link, useLocation } from 'react-router-dom';
import { Home, Car, Wrench, AlertCircle } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Dashboard', icon: <Home size={20} /> },
    { path: '/vehicles', label: 'Vehicles', icon: <Car size={20} /> },
    { path: '/components', label: 'Components', icon: <Wrench size={20} /> },
    { path: '/issues', label: 'Issues & Repairs', icon: <AlertCircle size={20} /> },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-title">AutoService Pro</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
