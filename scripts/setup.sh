#!/bin/bash

# Setup script for the Revision Reminder App

echo "Setting up the Revision Reminder App..."

# Create .env files from examples
echo "Creating .env files..."
cp backend/.env.example backend/.env
echo "Created backend/.env - Please update with your actual values"

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your actual values"
echo "2. Make sure MongoDB is running"
echo "3. Start the backend: cd backend && npm run dev"
echo "4. Start the frontend: cd frontend && npm start"
echo "5. Start the worker: node scripts/start-worker.js"