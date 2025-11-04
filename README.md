# Virtual Classroom

A comprehensive virtual classroom application built with React for the frontend and Node.js/Express for the backend, featuring real-time chat, quiz management, materials sharing, and administrative controls.

## Features

### User Management
- User registration and authentication
- Role-based access (Student, Teacher, Admin)
- Secure JWT-based authentication

### Classroom Management
- Create and join classrooms
- Real-time messaging and chat
- Schedule management
- Materials upload and sharing

### Quiz System
- Create interactive quizzes
- Take quizzes with real-time scoring
- Analytics and performance tracking

### Administrative Dashboard
- User management
- Classroom oversight
- System analytics and reports
- Notification management

## Tech Stack

### Frontend
- React 18
- React Router for navigation
- Context API for state management
- CSS3 with modern styling
- Responsive design

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- Socket.io for real-time features

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Classrooms
- `GET /api/classrooms` - Get all classrooms
- `POST /api/classrooms` - Create classroom
- `GET /api/classrooms/:id` - Get classroom details
- `POST /api/classrooms/:id/join` - Join classroom

### Quizzes
- `GET /api/quizzes` - Get quizzes
- `POST /api/quizzes` - Create quiz
- `GET /api/quizzes/:id` - Get quiz details
- `POST /api/quizzes/:id/submit` - Submit quiz answers

### Materials
- `GET /api/materials` - Get materials
- `POST /api/materials` - Upload material
- `GET /api/materials/:id/download` - Download material

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get system statistics
- `DELETE /api/admin/users/:id` - Delete user

## Project Structure

```
virtual-classroom/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── .gitignore
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, please contact the development team or create an issue in the repository.
