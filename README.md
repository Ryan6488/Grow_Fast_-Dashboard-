# Learning Management System (LMS)

A full-stack Learning Management System with separate instructor and student dashboards, built with Next.js frontend and Node.js/Express backend with MongoDB.

## Project Structure

```
project/
├── backend/           # Node.js/Express API server
├── frontend/          # Next.js React application
├── start-backend.bat  # Windows script to start backend
├── start-frontend.bat # Windows script to start frontend
└── README.md
```

## Features

### For Students
- Browse and enroll in courses
- Track learning progress
- View certificates upon completion
- Rate and review courses
- Personal dashboard with analytics

### For Instructors
- Create and manage courses
- View student enrollments
- Track earnings and analytics
- Manage course content and sections
- Monitor student progress

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (already configured)
- Git

### Option 1: Using Batch Scripts (Windows)

1. **Start Backend Server:**
   ```bash
   # Double-click start-backend.bat or run:
   start-backend.bat
   ```

2. **Start Frontend (in a new terminal):**
   ```bash
   # Double-click start-frontend.bat or run:
   start-frontend.bat
   ```

### Option 2: Manual Setup

1. **Backend Setup:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend Setup (in a new terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

## Default Test Accounts

You can create accounts through the registration page with the following roles:
- **Student Role:** Select "Student" during registration
- **Instructor Role:** Select "Instructor" during registration

## Database Configuration

The application is pre-configured to connect to MongoDB Atlas:
- **Database:** `lms_database`
- **Connection:** Already configured in backend/.env

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Course Management
- `GET /api/courses` - List all courses
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/:id` - Update course

### Student Features
- `GET /api/student/dashboard` - Student dashboard data
- `POST /api/enrollments` - Enroll in course
- `GET /api/student/certificates` - View certificates

### Instructor Features
- `GET /api/instructor/dashboard` - Instructor dashboard
- `GET /api/instructor/earnings` - View earnings
- `GET /api/instructor/analytics` - Course analytics

## Technology Stack

### Frontend
- **Framework:** Next.js 15
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI
- **State Management:** React Context
- **HTTP Client:** Axios

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT
- **Security:** Helmet, CORS, Rate Limiting

## Development

### Backend Development
```bash
cd backend
npm run dev  # Starts with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Starts Next.js dev server
```

## Deployment

### Environment Variables

**Backend (.env):**
```
PORT=5000
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=your_frontend_url
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=your_backend_api_url
```

## Troubleshooting

### Common Issues

1. **Backend won't start:**
   - Check if MongoDB connection string is correct
   - Ensure all environment variables are set
   - Verify Node.js version (v16+)

2. **Frontend can't connect to backend:**
   - Ensure backend is running on port 5000
   - Check CORS configuration
   - Verify API URL in frontend config

3. **Database connection issues:**
   - Confirm MongoDB Atlas credentials
   - Check network connectivity
   - Verify database name in connection string

### Support

If you encounter any issues:
1. Check the console logs for error messages
2. Ensure both frontend and backend servers are running
3. Verify environment variables are correctly set
4. Check MongoDB Atlas connection status

## License

This project is for educational purposes.
