import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/analytics');
      setAnalytics(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  if (currentUser?.role !== 'teacher') {
    return <div>Access denied. Only teachers can view analytics.</div>;
  }

  if (loading) return <div>Loading analytics...</div>;

  return (
    <div className="analytics">
      <h1>Performance Analytics</h1>

      {analytics && (
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3>Total Students</h3>
            <p className="metric">{analytics.totalStudents}</p>
          </div>

          <div className="analytics-card">
            <h3>Total Classrooms</h3>
            <p className="metric">{analytics.totalClassrooms}</p>
          </div>

          <div className="analytics-card">
            <h3>Total Quizzes</h3>
            <p className="metric">{analytics.totalQuizzes}</p>
          </div>

          <div className="analytics-card">
            <h3>Average Quiz Score</h3>
            <p className="metric">{analytics.averageScore}%</p>
          </div>

          <div className="analytics-card">
            <h3>Student Participation</h3>
            <p className="metric">{analytics.participationRate}%</p>
          </div>

          <div className="analytics-card">
            <h3>Active Students</h3>
            <p className="metric">{analytics.activeStudents}</p>
          </div>
        </div>
      )}

      <div className="charts-section">
        <h2>Quiz Performance Trends</h2>
        <div className="chart-placeholder">
          <p>Chart visualization would go here</p>
        </div>
      </div>

      <div className="student-progress">
        <h2>Student Progress</h2>
        <div className="progress-list">
          {analytics?.studentProgress?.map(student => (
            <div key={student._id} className="progress-item">
              <h4>{student.name}</h4>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${student.progress}%` }}
                ></div>
              </div>
              <span>{student.progress}% Complete</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
