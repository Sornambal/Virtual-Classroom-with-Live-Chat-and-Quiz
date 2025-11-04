import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const CreateClassroom = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subject: ''
  });
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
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

    try {
      const response = await axios.post('http://localhost:5000/api/classrooms', formData);
      alert('Classroom created successfully!');
      navigate('/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create classroom');
    }
    setLoading(false);
  };

  if (currentUser?.role !== 'teacher') {
    return <div>Access denied. Only teachers can create classrooms.</div>;
  }

  return (
    <div className="create-classroom">
      <h1>Create New Classroom</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Classroom Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="form-group">
          <label>Subject:</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Classroom'}
        </button>
      </form>
    </div>
  );
};

export default CreateClassroom;
