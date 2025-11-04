import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/classrooms/my-classrooms');
      setClassrooms(response.data);
    } catch (error) {
      console.error('Error fetching classrooms:', error);
    }
  };

  const handleJoinClassroom = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/classrooms/join', {
        code: joinCode
      });
      setClassrooms([...classrooms, response.data]);
      setJoinCode('');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to join classroom');
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {currentUser?.name}</h1>
        {currentUser?.role === 'teacher' && (
          <Link to="/create-classroom" className="btn btn-primary">
            Create Classroom
          </Link>
        )}
      </div>

      <div className="join-classroom">
        <h3>Join Classroom</h3>
        <form onSubmit={handleJoinClassroom}>
          <input
            type="text"
            placeholder="Enter class code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Joining...' : 'Join'}
          </button>
        </form>
      </div>

      <div className="classrooms-grid">
        <h2>Your Classrooms</h2>
        {classrooms.length === 0 ? (
          <p>No classrooms found. Join a classroom or create one.</p>
        ) : (
          <div className="classrooms-list">
            {classrooms.map(classroom => (
              <div key={classroom._id} className="classroom-card">
                <h3>{classroom.name}</h3>
                <p>{classroom.description}</p>
                <p><strong>Code:</strong> {classroom.code}</p>
                <Link to={`/classroom/${classroom._id}`} className="btn">
                  Enter Classroom
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
