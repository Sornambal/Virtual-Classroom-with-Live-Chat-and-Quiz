import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [reports, setReports] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchStats();
      fetchUsers();
      fetchClassrooms();
    }
  }, [currentUser]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchClassrooms = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/classrooms', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setClassrooms(response.data);
    } catch (error) {
      console.error('Error fetching classrooms:', error);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/admin/users/${userId}/role`, { role: newRole }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchUsers();
    } catch (error) {
      alert('Error updating user role');
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        fetchUsers();
        fetchStats();
      } catch (error) {
        alert('Error deleting user');
      }
    }
  };

  const deleteClassroom = async (classroomId) => {
    if (window.confirm('Are you sure you want to delete this classroom?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/classrooms/${classroomId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        fetchClassrooms();
        fetchStats();
      } catch (error) {
        alert('Error deleting classroom');
      }
    }
  };

  const generateReport = async (type) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/admin/reports?type=${type}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setReports({ type, data: response.data });
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report: ' + (error.response?.data?.message || error.message));
    }
  };

  const downloadReport = () => {
    if (!reports) return;

    let csvContent = '';
    let filename = '';

    switch (reports.type) {
      case 'users':
        csvContent = 'Role,Count\n' +
          reports.data.map(item => `${item._id},${item.count}`).join('\n');
        filename = 'user_distribution_report.csv';
        break;
      case 'classrooms':
        csvContent = 'Name,Code,Teacher,Students\n' +
          reports.data.map(classroom =>
            `"${classroom.name}","${classroom.code}","${classroom.teacherName || 'Not assigned'}",${classroom.studentCount}`
          ).join('\n');
        filename = 'classroom_details_report.csv';
        break;
      case 'activity':
        csvContent = 'Metric,Count\n' +
          `New Users,${reports.data.recentUsers}\n` +
          `New Classrooms,${reports.data.recentClassrooms}\n` +
          `New Quizzes,${reports.data.recentQuizzes}\n` +
          `New Messages,${reports.data.recentMessages}`;
        filename = 'activity_report.csv';
        break;
      default:
        return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (currentUser?.role !== 'admin') {
    return <div>Access denied. Admin role required.</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
        <button
          className={activeTab === 'classrooms' ? 'active' : ''}
          onClick={() => setActiveTab('classrooms')}
        >
          Classroom Management
        </button>
        <button
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => setActiveTab('reports')}
        >
          Reports
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'overview' && stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.totalUsers}</p>
            </div>
            <div className="stat-card">
              <h3>Students</h3>
              <p className="stat-number">{stats.totalStudents}</p>
            </div>
            <div className="stat-card">
              <h3>Teachers</h3>
              <p className="stat-number">{stats.totalTeachers}</p>
            </div>
            <div className="stat-card">
              <h3>Admins</h3>
              <p className="stat-number">{stats.totalAdmins}</p>
            </div>
            <div className="stat-card">
              <h3>Classrooms</h3>
              <p className="stat-number">{stats.totalClassrooms}</p>
            </div>
            <div className="stat-card">
              <h3>Quizzes</h3>
              <p className="stat-number">{stats.totalQuizzes}</p>
            </div>
            <div className="stat-card">
              <h3>Messages</h3>
              <p className="stat-number">{stats.totalMessages}</p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-management">
            <h2>User Management</h2>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          value={user.role}
                          onChange={(e) => updateUserRole(user._id, e.target.value)}
                        >
                          <option value="student">Student</option>
                          <option value="teacher">Teacher</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => deleteUser(user._id)}
                          className="btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'classrooms' && (
          <div className="classrooms-management">
            <h2>Classroom Management</h2>
            <div className="classrooms-list">
              {classrooms.map(classroom => (
                <div key={classroom._id} className="classroom-admin-card">
                  <h3>{classroom.name}</h3>
                  <p><strong>Code:</strong> {classroom.code}</p>
                  <p><strong>Teacher:</strong> {classroom.teacher?.name}</p>
                  <p><strong>Students:</strong> {classroom.students?.length || 0}</p>
                  <button
                    onClick={() => deleteClassroom(classroom._id)}
                    className="btn-danger"
                  >
                    Delete Classroom
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="reports-section">
            <h2>Reports</h2>
            <div className="report-buttons">
              <button onClick={() => generateReport('users')}>User Distribution</button>
              <button onClick={() => generateReport('classrooms')}>Classroom Details</button>
              <button onClick={() => generateReport('activity')}>Recent Activity</button>
            </div>

            {reports && (
              <div className="report-results">
                <div className="report-header">
                  <h3>{reports.type.charAt(0).toUpperCase() + reports.type.slice(1)} Report</h3>
                  <button onClick={downloadReport} className="btn btn-primary">
                    Download CSV
                  </button>
                </div>
                {reports.type === 'users' && (
                  <div className="report-content">
                    <h4>User Distribution by Role:</h4>
                    <ul>
                      {reports.data.map(item => (
                        <li key={item._id}>
                          <strong>{item._id.charAt(0).toUpperCase() + item._id.slice(1)}s:</strong> {item.count}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {reports.type === 'classrooms' && (
                  <div className="report-content">
                    <h4>Classroom Details:</h4>
                    <div className="classroom-report-list">
                      {reports.data.map(classroom => (
                        <div key={classroom._id} className="classroom-report-item">
                          <h5>{classroom.name}</h5>
                          <p><strong>Code:</strong> {classroom.code}</p>
                          <p><strong>Teacher:</strong> {classroom.teacherName || 'Not assigned'}</p>
                          <p><strong>Students:</strong> {classroom.studentCount}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {reports.type === 'activity' && (
                  <div className="report-content">
                    <h4>Recent Activity (Last 30 days):</h4>
                    <ul>
                      <li><strong>New Users:</strong> {reports.data.recentUsers}</li>
                      <li><strong>New Classrooms:</strong> {reports.data.recentClassrooms}</li>
                      <li><strong>New Quizzes:</strong> {reports.data.recentQuizzes}</li>
                      <li><strong>New Messages:</strong> {reports.data.recentMessages}</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
