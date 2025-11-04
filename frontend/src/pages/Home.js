import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="app-container">
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Welcome to Virtual Classroom</h1>
        <p>A comprehensive platform for online learning and teaching</p>
        <div style={{ marginTop: '2rem' }}>
          <Link to="/login" className="btn btn-primary" style={{ marginRight: '1rem' }}>
            Login
          </Link>
          <Link to="/register" className="btn" style={{ marginRight: '1rem' }}>
            Register
          </Link>
          <Link to="/admin-login" className="btn btn-secondary">
            Admin Login
          </Link>
        </div>
        <div style={{ marginTop: '3rem', textAlign: 'left', maxWidth: '800px', margin: '3rem auto' }}>
          <h2>Features</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
              <strong>User Authentication:</strong> Secure login and registration for students and teachers
            </li>
            <li style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
              <strong>Classroom Management:</strong> Create and join classrooms with unique codes
            </li>
            <li style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
              <strong>Real-time Chat:</strong> Live messaging within classrooms using WebSocket
            </li>
            <li style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
              <strong>Quiz System:</strong> Create and take quizzes with automatic grading
            </li>
            <li style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
              <strong>Role-based Access:</strong> Different permissions for teachers and students
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Home;
