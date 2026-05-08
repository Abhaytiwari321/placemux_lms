import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  User,
  Users,
  LogOut,
  Settings,

  Search,
  ChevronDown,
  FileText,
  PlaySquare,
  Folder,
  Target,
  Menu,
  X
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import './DashboardLayout.css';

const DashboardLayout = ({ role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = {
    student: [
      { path: '/student', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
      { path: '/student/learn', label: 'Learn', icon: <BookOpen size={18} /> },
    ],
    instructor: [
      { path: '/instructor', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
      { path: '/instructor/students', label: 'Students', icon: <Users size={18} /> },
      { path: '/instructor/assignments', label: 'Assignments', icon: <FileText size={18} /> },
      { path: '/instructor/group-tasks', label: 'Group Tasks', icon: <Target size={18} /> },
      { path: '/instructor/lectures', label: 'Lectures', icon: <PlaySquare size={18} /> },
      { path: '/instructor/resources', label: 'Resources', icon: <Folder size={18} /> },
    ],
    admin: [
      { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
      { path: '/admin/users', label: 'Manage Users', icon: <Users size={18} /> },
      { path: '/admin/manage', label: 'Manage Batches & Courses', icon: <Folder size={18} /> },
      { path: '/admin/settings', label: 'Settings', icon: <Settings size={18} /> },
    ]
  };

  const links = (navItems[role] || []).filter(item => {
    if (role === 'instructor') {
      if (item.path === '/instructor/students') return user?.permissions?.viewStudents;
      if (item.path === '/instructor/assignments') return user?.permissions?.publishAssignments;
      if (item.path === '/instructor/group-tasks') return user?.permissions?.publishGroupTask;
      if (item.path === '/instructor/lectures') return user?.permissions?.publishLectures;
      if (item.path === '/instructor/resources') return user?.permissions?.publishResources;
    }
    return true;
  });

  return (
    <div className="dashboard-container top-nav-layout">
      {/* Top Navbar */}
      <header className="top-navbar">
        <div className="top-navbar-container">
          <div className="top-navbar-left">
            <button 
              className="hamburger-menu" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="logo" onClick={() => { setMobileMenuOpen(false); navigate(`/${role}`); }} style={{ cursor: 'pointer' }}>
              <img src="/logo.jpeg" alt="Placemux" style={{ height: '40px' }} />
              <h2 className="logo-text">Placemux</h2>
            </div>
          </div>

          <nav className="top-navbar-center">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.exact}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="top-navbar-right">


            <div className="user-dropdown-container" ref={dropdownRef}>
              <div
                className="user-dropdown"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="avatar-small">{user?.name?.charAt(0) || 'U'}</div>
                <div className="user-info-stacked">
                  <span className="user-dropdown-name">{user?.name || 'User'}</span>
                  <span className="user-dropdown-role">{role}</span>
                </div>
                <ChevronDown size={16} className="dropdown-icon" />
              </div>

              {dropdownOpen && (
                <div className="dropdown-menu">
                  <div
                    className="dropdown-item"
                    onClick={() => { setDropdownOpen(false); navigate(`/${role}/profile`); }}
                  >
                    <User size={16} /> Profile
                  </div>
                  <div className="dropdown-divider"></div>
                  <div
                    className="dropdown-item text-danger"
                    onClick={() => { setDropdownOpen(false); handleLogout(); }}
                  >
                    <LogOut size={16} /> Logout
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)}>
          <nav className="mobile-menu-content" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-menu-header">
              <div className="logo">
                <img src="/logo.jpeg" alt="Placemux" style={{ height: '32px' }} />
                <h2 style={{ fontSize: '1.1rem' }}>Placemux</h2>
              </div>
              <button className="close-menu" onClick={() => setMobileMenuOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="mobile-nav-links">
              {links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.exact}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="main-content">
        <div className="content-area animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
