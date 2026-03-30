import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Import components
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import ReminderList from './pages/ReminderList';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import AITutor from './pages/AITutor';
import ServiceWorkerRegistration from './components/ServiceWorkerRegistration';

// Import services
import AuthService from './services/authService';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      // Validate token and fetch user data
      AuthService.getCurrentUser()
        .then(user => {
          setCurrentUser(user);
          setLoading(false);
        })
        .catch(error => {
          console.error('Failed to fetch user:', error);
          localStorage.removeItem('token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (userData) => {
    setCurrentUser(userData.user);
    localStorage.setItem('token', userData.token);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('token');
    AuthService.logout();
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        {currentUser && <Navbar onLogout={logout} />}
        {currentUser && <ServiceWorkerRegistration />}
        <Routes>
          <Route 
            path="/login" 
            element={currentUser ? <Navigate to="/dashboard" /> : <Login onLogin={login} />} 
          />
          <Route 
            path="/signup" 
            element={currentUser ? <Navigate to="/dashboard" /> : <Signup onLogin={login} />} 
          />
          <Route 
            path="/dashboard" 
            element={currentUser ? <Dashboard user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/calendar" 
            element={currentUser ? <Calendar user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/reminders" 
            element={currentUser ? <ReminderList user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/settings" 
            element={currentUser ? <Settings user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/profile" 
            element={currentUser ? <Profile user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/ai-tutor" 
            element={currentUser ? <AITutor user={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/" 
            element={<Navigate to={currentUser ? "/dashboard" : "/login"} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;