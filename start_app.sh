#!/bin/bash

# Kill any existing processes on ports 3000 or 8000
echo "Cleaning up ports..."
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null

# Start Backend
echo "Starting Backend..."
if [ ! -d "backend/venv" ]; then
    echo "Creating Python virtual environment..."
    cd backend
    python3 -m venv venv
    cd ..
fi
source backend/venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --port 8000 --reload &
BACKEND_PID=$!

# Start Frontend
echo "Starting Frontend..."
npm install
npm run dev &
FRONTEND_PID=$!

echo "Application started!"
echo "Backend running on PID $BACKEND_PID"
echo "Frontend running on PID $FRONTEND_PID"
echo "Access the app at http://localhost:3000"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID
