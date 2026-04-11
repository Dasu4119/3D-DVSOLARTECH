#!/bin/bash

# Solar Platform - Installation Script
# This script sets up the complete Solar Platform project

set -e

echo "╔════════════════════════════════════════╗"
echo "║   Solar Platform - Installation       ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check Node.js
echo -e "${BLUE}Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js 18+"
  exit 1
fi
NODE_VERSION=$(node -v)
echo "✅ Node.js $NODE_VERSION detected"
echo ""

# Install root dependencies
echo -e "${BLUE}Installing root dependencies...${NC}"
npm install
echo "✅ Root dependencies installed"
echo ""

# Install and setup backend
echo -e "${BLUE}Setting up Backend...${NC}"
cd backend
npm install
cp .env.example .env

echo "⚠️  ${YELLOW}Important: Update backend/.env with:${NC}"
echo "   - DATABASE_URL: Your PostgreSQL connection string"
echo "   - GEMINI_API_KEY: Your Google Gemini API key (optional)"
echo ""
echo "📝 Example DATABASE_URL:"
echo "   postgresql://user:password@localhost:5432/solar_platform"
echo ""
echo "After updating .env, run:"
echo "   cd backend && npx prisma migrate dev"
echo ""

cd ..

# Install and setup web
echo -e "${BLUE}Setting up Web App...${NC}"
cd web
npm install
cp .env.example .env.local
echo "✅ Web app configured"
echo ""

cd ..

# Install and setup mobile
echo -e "${BLUE}Setting up Mobile App...${NC}"
cd app
npm install
echo "✅ Mobile app configured"
echo ""

cd ..

# Summary
echo ""
echo "╔════════════════════════════════════════╗"
echo "║   Installation Complete! ✅            ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}Next Steps:${NC}"
echo ""
echo "1. ${YELLOW}Configure Backend Database:${NC}"
echo "   cd backend"
echo "   # Edit .env with your PostgreSQL URL"
echo "   npx prisma migrate dev"
echo "   npm run dev"
echo ""
echo "2. ${YELLOW}Start Web Application:${NC}"
echo "   cd web"
echo "   npm run dev"
echo ""
echo "3. ${YELLOW}Start Mobile Application:${NC}"
echo "   cd app"
echo "   npm start"
echo ""
echo -e "${BLUE}Open in browser:${NC}"
echo "   Web:  http://localhost:3000"
echo "   API:  http://localhost:3000/api/v1"
echo ""
echo -e "${GREEN}Full documentation available in SETUP.md${NC}"
