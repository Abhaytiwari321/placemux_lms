import { useState } from 'react';
import { apiFetch } from '../utils/api';
import Button from '../components/ui/Button';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Login.css'; // Reuse login styles

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiFetch('/users/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });

      const json = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError(json.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="login-container">
        <div className="login-card card" style={{ textAlign: 'center' }}>
          <div style={{ backgroundColor: 'var(--success-light)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <CheckCircle size={32} color="var(--success)" />
          </div>
          <h2 style={{ marginBottom: '0.5rem' }}>Check your email</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            We've sent a password reset link to <strong>{email}</strong>
          </p>
          <Link to="/login" className="btn btn-primary w-full" style={{ textDecoration: 'none', display: 'inline-block' }}>
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card card">
        <div className="login-header">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '1rem' }}>
            <ArrowLeft size={14} /> Back to Login
          </Link>
          <h2 style={{ fontSize: '24px' }}>Forgot Password?</h2>
          <p className="page-subtitle">Enter your email to receive a reset link</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                className="input-field"
                style={{ paddingLeft: '40px' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="login-btn" loading={loading}>
            Send Reset Link
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
