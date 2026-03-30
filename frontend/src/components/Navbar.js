import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/dashboard">
          <svg width="40" height="40" viewBox="0 0 100 100" className="me-2">
            <defs>
              <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{stopColor:'#fff', stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:'#e0e0ff', stopOpacity:1}} />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#logoGrad)" />
            <path d="M30 35 L50 25 L70 35 L70 65 L50 75 L30 65 Z" fill="#667eea" stroke="#764ba2" strokeWidth="2"/>
            <path d="M50 25 L50 75" stroke="#764ba2" strokeWidth="2"/>
            <path d="M30 45 L70 45" stroke="#764ba2" strokeWidth="2"/>
            <circle cx="50" cy="55" r="8" fill="#ffd700"/>
            <path d="M47 55 L49 58 L54 52" stroke="#667eea" strokeWidth="2" fill="none"/>
          </svg>
          <div>
            <span className="fw-bold fs-5">StudyMate</span>
            <small className="d-block" style={{fontSize: '10px', opacity: 0.8}}>Revision Reminder</small>
          </div>
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/dashboard">Dashboard</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/calendar">Calendar</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/reminders">Reminders</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/ai-tutor">
                <span className="me-1">🤖</span> AI Tutor
              </Link>
            </li>
          </ul>
          
          <ul className="navbar-nav">
            <li className="nav-item dropdown">
              <a 
                className="nav-link dropdown-toggle" 
                href="#" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i className="fas fa-user"></i> Account
              </a>
              <ul className="dropdown-menu">
                <li>
                  <Link className="dropdown-item" to="/profile">
                    <i className="fas fa-user-circle"></i> Profile
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item" to="/settings">
                    <i className="fas fa-cog"></i> Settings
                  </Link>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item" onClick={handleLogout}>
                    <i className="fas fa-sign-out-alt"></i> Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;