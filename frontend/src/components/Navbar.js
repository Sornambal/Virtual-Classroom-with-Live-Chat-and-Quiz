import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <h1>Virtual Classroom</h1>
      <div>
        {currentUser ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            {currentUser.role === 'teacher' && (
              <Link to="/analytics">Analytics</Link>
            )}
            {currentUser.role === 'admin' && (
              <Link to="/admin">Admin</Link>
            )}
            <NotificationBell />
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/admin-login">Admin Login</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
