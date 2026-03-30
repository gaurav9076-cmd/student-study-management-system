import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthService from '../services/authService';

const Signup = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await AuthService.signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        timezone: formData.timezone
      });
      
      onLogin(response);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to signup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="text-center mb-4">
              <svg width="80" height="80" viewBox="0 0 100 100" className="mb-3">
                <defs>
                  <linearGradient id="logoGradSignup" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{stopColor:'#fff', stopOpacity:1}} />
                    <stop offset="100%" style={{stopColor:'#e0e0ff', stopOpacity:1}} />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="45" fill="url(#logoGradSignup)" />
                <path d="M30 35 L50 25 L70 35 L70 65 L50 75 L30 65 Z" fill="#667eea" stroke="#764ba2" strokeWidth="2"/>
                <path d="M50 25 L50 75" stroke="#764ba2" strokeWidth="2"/>
                <path d="M30 45 L70 45" stroke="#764ba2" strokeWidth="2"/>
                <circle cx="50" cy="55" r="8" fill="#ffd700"/>
                <path d="M47 55 L49 58 L54 52" stroke="#667eea" strokeWidth="2" fill="none"/>
              </svg>
              <h1 className="text-white fw-bold">StudyMate</h1>
              <p className="text-white-50">Your Personal Revision Reminder</p>
            </div>
            
            <div className="card shadow-lg border-0">
              <div className="card-body p-4">
                <h4 className="text-center mb-4">Create Account</h4>
            
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="timezone" className="form-label">Timezone</label>
                <select
                  className="form-control"
                  id="timezone"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleChange}
                  required
                >
                  <option value="America/New_York">Eastern Time (US & Canada)</option>
                  <option value="America/Chicago">Central Time (US & Canada)</option>
                  <option value="America/Denver">Mountain Time (US & Canada)</option>
                  <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                  <option value="Europe/London">London</option>
                  <option value="Europe/Paris">Paris</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                  <option value="Asia/Kolkata">Kolkata</option>
                  <option value="Australia/Sydney">Sydney</option>
                </select>
              </div>
              
              <button 
                type="submit" 
                className="btn w-100 text-white"
                style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}
                disabled={loading}
              >
                {loading ? 'Signing up...' : 'Sign Up'}
              </button>
            </form>
            
            <div className="mt-3 text-center">
              <p className="mb-0">
                Already have an account? <Link to="/login" style={{color: '#667eea'}}>Login</Link>
              </p>
            </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;