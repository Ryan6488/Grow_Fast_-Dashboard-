# Learning Management System Backend

A Node.js/Express backend with MongoDB for a Learning Management System with instructor and student dashboards.

## Features

- JWT-based authentication
- Role-based access control (Student/Instructor)
- Course management
- Enrollment system
- Progress tracking
- Certificate generation
- Instructor earnings tracking
- Review system

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://dhingratushar519:2023220523@cluster0.a9tsr2b.mongodb.net/lms_database
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

3. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Courses
- `GET /api/courses` - Get all published courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create new course (Instructor only)
- `PUT /api/courses/:id` - Update course (Instructor only)
- `DELETE /api/courses/:id` - Delete course (Instructor only)
- `PUT /api/courses/:id/publish` - Publish/unpublish course

### Enrollments
- `POST /api/enrollments` - Enroll in course (Student only)
- `GET /api/enrollments/my-courses` - Get student's courses
- `PUT /api/enrollments/:id/progress` - Update lesson progress
- `GET /api/enrollments/:id/certificate` - Get certificate

### Instructor Dashboard
- `GET /api/instructor/dashboard` - Get dashboard data
- `GET /api/instructor/courses` - Get instructor's courses
- `GET /api/instructor/students` - Get enrolled students
- `GET /api/instructor/earnings` - Get earnings data
- `GET /api/instructor/analytics` - Get analytics data

### Student Dashboard
- `GET /api/student/dashboard` - Get dashboard data
- `GET /api/student/courses` - Get enrolled courses
- `GET /api/student/certificates` - Get certificates
- `GET /api/student/browse` - Browse available courses
- `POST /api/student/reviews` - Add course review
- `GET /api/student/wishlist` - Get wishlist

## Database Models

- **User** - User accounts with roles
- **Course** - Course information with sections and lessons
- **Enrollment** - Student course enrollments with progress
- **Review** - Course reviews and ratings
- **Certificate** - Course completion certificates
- **InstructorEarning** - Instructor earnings tracking

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation with express-validator
