# Student Revision Reminder App

A web application that helps students manage their revision schedule with calendar-based reminders, notifications, and progress tracking.

## Features

- **User Authentication**: Sign up, login, and manage user profiles
- **Calendar View**: Month/week/day views to visualize revision reminders
- **Reminder Management**: Create, edit, and delete revision reminders with topics, subjects, notes, and YouTube links
- **Notifications**: Receive push notifications and emails for due reminders
- **Progress Tracking**: View revision history and track completion statistics
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- React.js
- Bootstrap 5
- React Router
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing

### Workers
- Background worker for processing scheduled notifications

## Project Structure

```
/project-root
├─ frontend/                # React SPA
│  ├─ public/
│  └─ src/
│     ├─ components/
│     ├─ pages/
│     ├─ services/          
│     └─ App.js, index.js
├─ backend/
│  ├─ src/
│  │  ├─ controllers/
│  │  ├─ routes/
│  │  ├─ services/         
│  │  ├─ models/           
│  │  └─ workers/          
│  └─ config/
├─ scripts/
├─ docker/
├─ docs/
└─ tests/
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sem6-project
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=mongodb://localhost:27017/revision_app
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```

3. **Start the notification worker**
   ```bash
   node scripts/start-worker.js
   ```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### User
- `GET /api/user` - Get user profile
- `PUT /api/user` - Update user preferences

### Reminders
- `POST /api/reminders` - Create a reminder
- `GET /api/reminders` - Get reminders (with date range filters)
- `GET /api/reminders/:id` - Get a specific reminder
- `PUT /api/reminders/:id` - Update a reminder
- `DELETE /api/reminders/:id` - Delete a reminder
- `POST /api/reminders/:id/mark-done` - Mark reminder as done
- `POST /api/reminders/:id/snooze` - Snooze a reminder

### Devices
- `POST /api/devices` - Register device token
- `DELETE /api/devices/:id` - Unregister device token

### Notifications
- `GET /api/notifications` - Get notification logs

## Deployment

### Backend
Can be deployed to:
- Heroku
- AWS ECS
- DigitalOcean App Platform
- Render

### Frontend
Can be deployed to:
- Vercel
- Netlify
- GitHub Pages

### Database
- MongoDB Atlas (recommended for production)

## Future Enhancements

- Recurring reminders with custom rules
- Spaced repetition algorithm (SRS) for smarter reminders
- Study group collaboration features
- Mobile app with React Native
- Dark mode theme
- Export to PDF/CSV functionality
- Integration with Google Calendar

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.