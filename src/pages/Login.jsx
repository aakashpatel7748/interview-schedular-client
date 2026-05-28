import { useState } from 'react';
import { FaBolt } from 'react-icons/fa';
import { FiAlertTriangle } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      tempErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear validation error when typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
    if (apiError || authError) {
      setApiError('');
      clearError();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setApiError('');

    try {
      const user = await login(formData.email, formData.password);
      if (user.role === 'recruiter') {
        navigate('/recruiter-dashboard');
      } else {
        navigate('/candidate-dashboard');
      }
    } catch (err) {
      setApiError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center py-2 py-sm-3" style={{ minHeight: 'calc(100vh - 72px)' }}>
      <div className="row justify-content-center w-100">
        <div className="col-12 col-sm-9 col-md-7 col-lg-5 col-xl-4 px-0">
          <div className="card glass-panel auth-card animate-fade-in p-3 p-sm-4 d-flex flex-column gap-3">
            <div className="text-center d-flex flex-column gap-1 justify-content-center align-items-center">
              <FaBolt size={28} style={{ color: '#f59e0b', marginBottom: '4px' }} />
              <h2 style={{ fontSize: '1.5rem', marginBottom: '2px' }}>Welcome Back</h2>
              
            </div>

            {(apiError || authError) && (
              <div className="alert glass-alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                <FiAlertTriangle size={14} /> {apiError || authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="email" style={{ fontSize: '0.825rem' }}>Email Address</label>
                <input
                  className="form-control"
                  type="email"
                  id="email"
                  name="email"
                  placeholder="name@company.com"
                  style={{ padding: '8px 12px', height: '40px', fontSize: '0.9rem' }}
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.email && <span className="error-text-msg" style={{ fontSize: '0.725rem' }}>{errors.email}</span>}
              </div>

              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="password" style={{ fontSize: '0.825rem' }}>Password</label>
                <input
                  className="form-control"
                  type="password"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  style={{ padding: '8px 12px', height: '40px', fontSize: '0.9rem' }}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.password && <span className="error-text-msg" style={{ fontSize: '0.725rem' }}>{errors.password}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 mt-2"
                style={{ height: '40px', fontSize: '0.9rem', padding: '8px' }}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Sign In'}
              </button>
            </form>

            <div className="auth-footer d-flex flex-column justify-content-center align-items-center gap-1 pt-2 border-top border-white border-opacity-10 text-center">
              <span className="text-muted small" style={{ fontSize: '0.75rem' }}>Don't have an account?</span>
              <Link to="/signup" className="auth-link" style={{ fontSize: '0.85rem' }} onClick={clearError}>
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
