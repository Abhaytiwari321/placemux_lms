import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  BookOpen, 
  User, 
  Users, 
  LogOut,
  Settings,
  Bell,
  Search,
  ChevronDown,
  FileText,
  PlaySquare,
  Folder
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import './DashboardLayout.css';

const DashboardLayout = ({ role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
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
      { path: '/student/profile', label: 'Profile', icon: <User size={18} /> },
    ],
    instructor: [
      { path: '/instructor', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
      { path: '/instructor/students', label: 'Students', icon: <Users size={18} /> },
      { path: '/instructor/assignments', label: 'Assignments', icon: <FileText size={18} /> },
      { path: '/instructor/profile', label: 'Profile', icon: <User size={18} /> },
    ],
    admin: [
      { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
      { path: '/admin/users', label: 'Manage Users', icon: <Users size={18} /> },
      { path: '/admin/settings', label: 'Settings', icon: <Settings size={18} /> },
    ]
  };

  const links = navItems[role] || [];

  return (
    <div className="dashboard-container top-nav-layout">
      {/* Top Navbar */}
      <header className="top-navbar">
        <div className="top-navbar-container">
          <div className="top-navbar-left">
            <div className="logo">
              <div className="logo-mark"></div>
              <h2>Placemux</h2>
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
            <button className="icon-btn notification-btn" onClick={() => alert("No new notifications")}>
              <Bell size={20} />
              <span className="notification-dot">3</span>
            </button>
            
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
