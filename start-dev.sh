#!/bin/bash

# Solar Platform - Development Server Script
# Runs all services concurrently

set -e

echo "╔════════════════════════════════════════╗"
echo "║   Solar Platform - Development      ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Check if services are configured
echo "Checking configuration..."

if [ ! -f "backend/.env" ]; then
  echo "❌ backend/.env not found"
  echo "Please run ./install.sh first and configure your database"
  exit 1
fi

if [ ! -f "web/.env.local" ]; then
  echo "❌ web/.env.local not found"
  echo "Please run ./install.sh first"
  exit 1
fi

echo "✅ Configuration found"
echo ""

# Create logs directory
mkdir -p logs

echo "Starting services..."
echo ""

# Function to cleanup on exit
cleanup() {
  echo ""
  echo "Stopping services..."
  kill $BACKEND_PID 2>/dev/null || true
  kill $WEB_PID 2>/dev/null || true
  echo "Services stopped"
}

trap cleanup EXIT

# Start Backend
echo "📦 Starting Backend on port 3000..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..
sleep 2

# Start Web
echo "🌐 Starting Web App on port 3000 (or next available)..."
cd web
npm run dev > ../logs/web.log 2>&1 &
WEB_PID=$!
cd ..
sleep 2

echo ""
echo "╔════════════════════════════════════════╗"
echo "║   Services Running ✅                  ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "📊 API:    http://localhost:3000/api/v1"
echo "🌐 Web:    http://localhost:3000"
echo ""
echo "📱 For Mobile App, in another terminal:"
echo "   cd app && npm start"
echo ""
echo "📝 Logs:"
echo "   Backend: tail -f logs/backend.log"
echo "   Web:     tail -f logs/web.log"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for processes
wait
