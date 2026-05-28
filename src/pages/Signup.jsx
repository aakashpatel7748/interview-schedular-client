import { useState } from 'react';
import { FaBolt, FaBriefcase, FaGraduationCap } from 'react-icons/fa';
import { FiAlertTriangle } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const { register, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'candidate' // Default role
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name) {
      tempErrors.name = 'Full Name is required';
    }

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

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear validation errors when typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
    if (apiError || authError) {
      setApiError('');
      clearError();
    }
  };

  const handleRoleSelect = (selectedRole) => {
    setFormData({
      ...formData,
      role: selectedRole
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setApiError('');

    try {
      const user = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
      );
      if (user.role === 'recruiter') {
        navigate('/recruiter-dashboard');
      } else {
        navigate('/candidate-dashboard');
      }
    } catch (err) {
      console.log('Registration error:', err);
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center py-2 py-sm-3" style={{ minHeight: 'calc(100vh - 72px)' }}>
      <div className="row justify-content-center w-100">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5 px-0">
          <div className="card glass-panel auth-card animate-fade-in p-3 p-sm-4 d-flex flex-column gap-2">
            <div className="text-center d-flex   gap-1 justify-content-center align-items-center">
              <FaBolt size={24} style={{ color: '#f59e0b', marginBottom: '2px' }} />
              <h2 style={{ fontSize: '1.4rem', marginBottom: '0' }}>Sign Up</h2>
              
            </div>

            {(apiError || authError) && (
              <div className="alert glass-alert-danger d-flex align-items-center gap-2 py-1 px-3 mb-0" style={{ fontSize: '0.8rem' }}>
                <FiAlertTriangle size={14} /> {apiError || authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
              <div className="form-group d-flex flex-column gap-1 mb-1">
                <label className="form-label text-center w-100 mt-3" style={{ fontSize: '0.8rem' }}>
                  I want to sign up as:
                </label>
                <div className="row g-2 role-btn-container">
                  <div className="col-12 col-sm-6">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('candidate')}
                      className={`role-selection-btn d-flex align-items-center justify-content-center gap-2 ${formData.role === 'candidate' ? 'active' : ''}`}
                      style={{ padding: '6px 12px', fontSize: '0.8rem', height: '36px', borderRadius: '8px' }}
                      disabled={loading}
                    >
                      <FaGraduationCap size={14} /> Candidate
                    </button>
                  </div>
                  <div className="col-12 col-sm-6">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('recruiter')}
                      className={`role-selection-btn d-flex align-items-center justify-content-center gap-2 ${formData.role === 'recruiter' ? 'active' : ''}`}
                      style={{ padding: '6px 12px', fontSize: '0.8rem', height: '36px', borderRadius: '8px' }}
                      disabled={loading}
                    >
                      <FaBriefcase size={13} /> Recruiter
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="name" style={{ fontSize: '0.8rem' }}>Full Name</label>
                <input
                  className="form-control"
                  type="text"
                  id="name"
                  name="name"
                  placeholder="John Doe"
                  style={{ padding: '6px 12px', height: '36px', fontSize: '0.85rem' }}
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.name && <span className="error-text-msg" style={{ fontSize: '0.7rem' }}>{errors.name}</span>}
              </div>

              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="email" style={{ fontSize: '0.8rem' }}>Email Address</label>
                <input
                  className="form-control"
                  type="email"
                  id="email"
                  name="email"
                  placeholder="name@company.com"
                  style={{ padding: '6px 12px', height: '36px', fontSize: '0.85rem' }}
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.email && <span className="error-text-msg" style={{ fontSize: '0.7rem' }}>{errors.email}</span>}
              </div>

              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="password" style={{ fontSize: '0.8rem' }}>Password</label>
                <input
                  className="form-control"
                  type="password"
                  id="password"
                  name="password"
                  placeholder="•••••••• (Min 6 chars)"
                  style={{ padding: '6px 12px', height: '36px', fontSize: '0.85rem' }}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.password && <span className="error-text-msg" style={{ fontSize: '0.7rem' }}>{errors.password}</span>}
              </div>

              <div className="form-group d-flex flex-column gap-1 mb-0">
                <label className="form-label mb-0" htmlFor="confirmPassword" style={{ fontSize: '0.8rem' }}>Confirm Password</label>
                <input
                  className="form-control"
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="••••••••"
                  style={{ padding: '6px 12px', height: '36px', fontSize: '0.85rem' }}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.confirmPassword && <span className="error-text-msg" style={{ fontSize: '0.7rem' }}>{errors.confirmPassword}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 mt-2"
                style={{ height: '36px', fontSize: '0.85rem', padding: '6px' }}
                disabled={loading}
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="auth-footer d-flex flex-column justify-content-center align-items-center gap-1 pt-2 border-top border-white border-opacity-10 text-center">
              <span className="text-muted small" style={{ fontSize: '0.725rem' }}>Already have an account?</span>
              <Link to="/login" className="auth-link" style={{ fontSize: '0.8rem' }} onClick={clearError}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
