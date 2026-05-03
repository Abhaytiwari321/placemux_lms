import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('student@placemux.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  const setDemoCredentials = (role) => {
    setPassword('password123');
    if (role === 'admin') setEmail('admin@placemux.com');
    if (role === 'instructor') setEmail('instructor@placemux.com');
    if (role === 'student') setEmail('student@placemux.com');
  };

  return (
    <div className="login-container">
      <div className="login-card card">
        <div className="login-header">
          <div className="logo">
            <img src="/logo.jpeg" alt="Placemux" style={{ height: '48px', marginBottom: '0.5rem' }} />
            <h2 style={{ fontSize: '24px' }}>Placemux</h2>
          </div>
          <p className="page-subtitle">Sign in to your account</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label className="input-label">Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary login-btn">
            Sign In
          </button>
        </form>

        <div className="demo-credentials">
          <p>Demo Accounts:</p>
          <div className="demo-buttons">
            <button type="button" className="badge badge-primary" onClick={() => setDemoCredentials('admin')}>Admin</button>
            <button type="button" className="badge badge-success" onClick={() => setDemoCredentials('instructor')}>Instructor</button>
            <button type="button" className="badge badge-warning" onClick={() => setDemoCredentials('student')}>Student</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
