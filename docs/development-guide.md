# Development Guide

This guide provides instructions for setting up and developing the Revision Reminder App.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Git
- Code editor (VS Code recommended)

## Initial Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd sem6-project
```

### 2. Environment Setup

Create a `.env` file in the `backend` directory based on `.env.example`:

```bash
cd backend
cp .env.example .env
```

Update the `.env` file with your actual values:
- `DATABASE_URL`: Your MongoDB connection string
- `JWT_SECRET`: A strong secret key for JWT token signing
- Other service credentials as needed

### 3. Install Dependencies

Install backend dependencies:
```bash
cd backend
npm install
```

Install frontend dependencies:
```bash
cd ../frontend
npm install
```

## Running the Application

### Development Mode

1. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

2. **Start the backend server**:
   ```bash
   cd backend
   npm run dev
   ```
   This will start the server on `http://localhost:5000` with auto-reload.

3. **Start the frontend development server**:
   ```bash
   cd frontend
   npm start
   ```
   This will start the React development server on `http://localhost:3000`.

4. **Start the notification worker**:
   ```bash
   node scripts/start-worker.js
   ```
   This will start the background worker that processes scheduled notifications.

### Production Mode

1. **Build the frontend**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Start the backend server**:
   ```bash
   cd backend
   npm start
   ```

## Project Structure

```
/project-root
├─ frontend/                # React SPA
│  ├─ public/               # Static assets
│  ├─ src/                  # Source code
│  │  ├─ components/        # Reusable UI components
│  │  ├─ pages/             # Page components
│  │  ├─ services/          # API service clients
│  │  ├─ App.js             # Main App component
│  │  └─ index.js           # Entry point
│  └─ package.json          # Frontend dependencies
├─ backend/                 # Node.js Express server
│  ├─ src/                  # Source code
│  │  ├─ controllers/       # Request handlers
│  │  ├─ routes/            # API route definitions
│  │  ├─ services/          # Business logic
│  │  ├─ models/            # Database models
│  │  ├─ workers/           # Background workers
│  │  ├─ middleware/        # Express middleware
│  │  └─ server.js          # Entry point
│  ├─ package.json          # Backend dependencies
│  └─ .env                  # Environment variables
├─ scripts/                 # Utility scripts
├─ docker/                  # Docker configuration
├─ docs/                    # Documentation
└─ tests/                   # Test files
```

## API Development

### Adding New Endpoints

1. Create a new controller in `backend/src/controllers/`
2. Add routes in `backend/src/routes/`
3. Register the routes in `backend/src/server.js`

### Database Models

All database models are defined in `backend/src/models/` using Mongoose schemas.

## Frontend Development

### Adding New Pages

1. Create a new component in `frontend/src/pages/`
2. Add the route in `frontend/src/App.js`

### Adding New Components

1. Create a new component in `frontend/src/components/`
2. Import and use the component in your pages

### Services

API calls are handled through service classes in `frontend/src/services/`.

## Testing

### Backend Tests

Run backend tests:
```bash
cd backend
npm test
```

### Frontend Tests

Run frontend tests:
```bash
cd frontend
npm test
```

## Deployment

### Using Docker

1. Build and start all services:
   ```bash
   cd docker
   docker-compose up --build
   ```

### Manual Deployment

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Deploy the backend:
   ```bash
   cd backend
   npm start
   ```

3. Deploy the worker as a separate process:
   ```bash
   node scripts/start-worker.js
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the PORT in `.env`
2. **MongoDB connection failed**: Check your DATABASE_URL in `.env`
3. **JWT secret missing**: Ensure JWT_SECRET is set in `.env`

### Debugging

- Check the console for error messages
- Use browser developer tools for frontend debugging
- Use logging in backend code for server-side debugging