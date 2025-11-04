import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import io from 'socket.io-client';
import axios from 'axios';

const Classroom = () => {
  const [classroom, setClassroom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [quizzes, setQuizzes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialDescription, setMaterialDescription] = useState('');
  const [materialFile, setMaterialFile] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDescription, setScheduleDescription] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleDuration, setScheduleDuration] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const { id } = useParams();
  const { currentUser } = useAuth();
  const socketRef = useRef();
  const messagesEndRef = useRef();

  useEffect(() => {
    fetchClassroom();
    fetchQuizzes();
    fetchMessages();
    fetchMaterials();
    fetchSchedules();

    // Connect to socket
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join-classroom', id);

    socketRef.current.on('receive-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchClassroom = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/classrooms/${id}`);
      setClassroom(response.data);
    } catch (error) {
      console.error('Error fetching classroom:', error);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/quizzes/classroom/${id}`);
      setQuizzes(response.data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/messages/classroom/${id}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/materials/${id}`);
      setMaterials(response.data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/schedules/${id}`);
      setSchedules(response.data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/schedules/${id}`, {
        title: scheduleTitle,
        description: scheduleDescription,
        date: scheduleDate,
        duration: scheduleDuration
      });
      setScheduleTitle('');
      setScheduleDescription('');
      setScheduleDate('');
      setScheduleDuration('');
      fetchSchedules();
    } catch (error) {
      console.error('Error creating schedule:', error);
    }
  };

  const deleteSchedule = async (scheduleId) => {
    try {
      await axios.delete(`http://localhost:5000/api/schedules/${id}/${scheduleId}`);
      fetchSchedules();
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const handleMaterialUpload = async (e) => {
    e.preventDefault();
    if (!materialFile) return;

    const formData = new FormData();
    formData.append('file', materialFile);
    formData.append('title', materialTitle);
    formData.append('description', materialDescription);

    try {
      await axios.post(`http://localhost:5000/api/materials/upload/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setMaterialTitle('');
      setMaterialDescription('');
      setMaterialFile(null);
      fetchMaterials();
    } catch (error) {
      console.error('Error uploading material:', error);
    }
  };

  const deleteMaterial = async (materialId) => {
    try {
      await axios.delete(`http://localhost:5000/api/materials/${id}/${materialId}`);
      fetchMaterials();
    } catch (error) {
      console.error('Error deleting material:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      // Save message to database
      await axios.post('http://localhost:5000/api/messages', {
        classroom: id,
        content: newMessage
      });

      const messageData = {
        classroomId: id,
        sender: currentUser,
        content: newMessage,
        timestamp: new Date()
      };

      socketRef.current.emit('send-message', messageData);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!classroom) return <div>Loading...</div>;

  return (
    <div className="classroom">
      <div className="classroom-header">
        <h1>{classroom.name}</h1>
        <p>{classroom.description}</p>
        <p><strong>Class Code:</strong> {classroom.code}</p>
      </div>

      <div className="classroom-tabs">
        <button 
          className={activeTab === 'chat' ? 'active' : ''}
          onClick={() => setActiveTab('chat')}
        >
          Live Chat
        </button>
        <button 
          className={activeTab === 'quizzes' ? 'active' : ''}
          onClick={() => setActiveTab('quizzes')}
        >
          Quizzes
        </button>
        <button
          className={activeTab === 'materials' ? 'active' : ''}
          onClick={() => setActiveTab('materials')}
        >
          Materials
        </button>
        <button
          className={activeTab === 'schedules' ? 'active' : ''}
          onClick={() => setActiveTab('schedules')}
        >
          Schedules
        </button>
      </div>

      <div className="classroom-content">
        {activeTab === 'chat' && (
          <div className="chat-container">
            <div className="messages-container">
              {messages.map((message, index) => (
                <div key={message._id || index} className="message">
                  <strong>{message.sender.name}:</strong> {message.content}
                  <span className="timestamp">
                    {new Date(message.createdAt || message.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="message-form">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
              />
              <button type="submit">Send</button>
            </form>
          </div>
        )}

        {activeTab === 'quizzes' && (
          <div className="quizzes-container">
            {currentUser.role === 'teacher' && (
              <a
                href={`/create-quiz/${id}`}
                className="btn btn-primary"
              >
                Create New Quiz
              </a>
            )}
            <div className="quizzes-list">
              {quizzes.map(quiz => (
                <div key={quiz._id} className="quiz-card">
                  <h3>{quiz.title}</h3>
                  <p>{quiz.description}</p>
                  <p>Questions: {quiz.questions.length}</p>
                  <a href={`/quiz/${quiz._id}`} className="btn">
                    {currentUser.role === 'teacher' ? 'View Results' : 'Take Quiz'}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="materials-container">
            {currentUser.role === 'teacher' && (
              <div className="upload-material">
                <h3>Upload Material</h3>
                <form onSubmit={handleMaterialUpload}>
                  <input
                    type="text"
                    placeholder="Title"
                    value={materialTitle}
                    onChange={(e) => setMaterialTitle(e.target.value)}
                    required
                  />
                  <textarea
                    placeholder="Description"
                    value={materialDescription}
                    onChange={(e) => setMaterialDescription(e.target.value)}
                  />
                  <input
                    type="file"
                    onChange={(e) => setMaterialFile(e.target.files[0])}
                    required
                  />
                  <button type="submit">Upload</button>
                </form>
              </div>
            )}

            <div className="materials-list">
              {materials.map(material => (
                <div key={material._id} className="material-card">
                  <h4>{material.title}</h4>
                  <p>{material.description}</p>
                  <a href={`http://localhost:5000/${material.fileUrl}`} target="_blank" rel="noopener noreferrer">
                    Download
                  </a>
                  {currentUser.role === 'teacher' && (
                    <button onClick={() => deleteMaterial(material._id)}>Delete</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schedules' && (
          <div className="schedules-container">
            {currentUser.role === 'teacher' && (
              <div className="create-schedule">
                <h3>Create Schedule</h3>
                <form onSubmit={handleScheduleSubmit}>
                  <input
                    type="text"
                    placeholder="Title"
                    value={scheduleTitle}
                    onChange={(e) => setScheduleTitle(e.target.value)}
                    required
                  />
                  <textarea
                    placeholder="Description"
                    value={scheduleDescription}
                    onChange={(e) => setScheduleDescription(e.target.value)}
                  />
                  <input
                    type="datetime-local"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Duration (e.g., 1 hour)"
                    value={scheduleDuration}
                    onChange={(e) => setScheduleDuration(e.target.value)}
                    required
                  />
                  <button type="submit">Create Schedule</button>
                </form>
              </div>
            )}

            <div className="schedules-list">
              {schedules.map(schedule => (
                <div key={schedule._id} className="schedule-card">
                  <h4>{schedule.title}</h4>
                  <p>{schedule.description}</p>
                  <p><strong>Date:</strong> {new Date(schedule.date).toLocaleString()}</p>
                  <p><strong>Duration:</strong> {schedule.duration}</p>
                  {currentUser.role === 'teacher' && (
                    <button onClick={() => deleteSchedule(schedule._id)}>Delete</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Classroom;
