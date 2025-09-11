#!/bin/bash

# SpamSafe Analyzer Setup Script
# This script automates the installation and setup process

set -e

echo "🚀 SpamSafe Analyzer Setup Script"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root"
   exit 1
fi

# Check system requirements
print_status "Checking system requirements..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js version: $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi

print_success "npm version: $(npm -v)"

# Check MySQL
if ! command -v mysql &> /dev/null; then
    print_warning "MySQL is not installed. Please install MySQL 8.0+ first."
    print_status "You can install MySQL using: sudo apt install mysql-server"
    read -p "Continue without MySQL? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    print_success "MySQL is installed"
fi

# Check Python
if ! command -v python3 &> /dev/null; then
    print_warning "Python 3 is not installed. Some sandbox features may not work."
else
    PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
    print_success "Python version: $(python3 --version)"
fi

# Check Firejail
if ! command -v firejail &> /dev/null; then
    print_warning "Firejail is not installed. Sandbox features will be limited."
    print_status "You can install Firejail using: sudo apt install firejail"
else
    print_success "Firejail is installed"
fi

print_status "System requirements check completed."

# Create .env file if it doesn't exist
if [ ! -f "backend/.env" ]; then
    print_status "Creating backend environment file..."
    cp backend/env.example backend/.env
    print_success "Created backend/.env file"
    print_warning "Please edit backend/.env with your configuration before starting the application"
else
    print_success "Backend environment file already exists"
fi

# Install backend dependencies
print_status "Installing backend dependencies..."
cd backend
npm install
print_success "Backend dependencies installed"

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd ../frontend
npm install
print_success "Frontend dependencies installed"

# Return to root directory
cd ..

# Create database setup script
print_status "Creating database setup script..."
cat > setup_database.sql << 'EOF'
-- SpamSafe Analyzer Database Setup
-- Run this script as MySQL root user

-- Create database
CREATE DATABASE IF NOT EXISTS spamsafe_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user
CREATE USER IF NOT EXISTS 'spamsafe_user'@'localhost' IDENTIFIED BY 'spamsafe_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON spamsafe_db.* TO 'spamsafe_user'@'localhost';

-- Flush privileges
FLUSH PRIVILEGES;

-- Show created database
SHOW DATABASES LIKE 'spamsafe_db';
EOF

print_success "Created setup_database.sql"

# Create startup script
print_status "Creating startup script..."
cat > start.sh << 'EOF'
#!/bin/bash

# SpamSafe Analyzer Startup Script

echo "🚀 Starting SpamSafe Analyzer..."

# Check if backend is running
if ! curl -s http://localhost:5003/health > /dev/null; then
    echo "Starting backend server..."
    cd backend
    npm run dev &
    BACKEND_PID=$!
    echo "Backend started with PID: $BACKEND_PID"
    cd ..
else
    echo "Backend is already running"
fi

# Wait a moment for backend to start
sleep 3

# Check if frontend is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "Starting frontend server..."
    cd frontend
    npm start &
    FRONTEND_PID=$!
    echo "Frontend started with PID: $FRONTEND_PID"
    cd ..
else
    echo "Frontend is already running"
fi

echo ""
echo "✅ SpamSafe Analyzer is starting..."
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:5003"
echo "🏥 Health Check: http://localhost:5003/health"
echo ""
echo "Default credentials:"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
wait
EOF

chmod +x start.sh
print_success "Created start.sh"

# Create stop script
print_status "Creating stop script..."
cat > stop.sh << 'EOF'
#!/bin/bash

# SpamSafe Analyzer Stop Script

echo "🛑 Stopping SpamSafe Analyzer..."

# Kill backend process
pkill -f "npm run dev" || true
pkill -f "node.*server.js" || true

# Kill frontend process
pkill -f "npm start" || true
pkill -f "react-scripts" || true

echo "✅ All SpamSafe Analyzer processes stopped"
EOF

chmod +x stop.sh
print_success "Created stop.sh"

# Create database initialization script
print_status "Creating database initialization script..."
cat > init_db.sh << 'EOF'
#!/bin/bash

# SpamSafe Analyzer Database Initialization

echo "🗄️ Initializing SpamSafe Analyzer database..."

# Check if MySQL is running
if ! systemctl is-active --quiet mysql; then
    echo "Starting MySQL service..."
    sudo systemctl start mysql
fi

# Run database setup
echo "Setting up database..."
mysql -u root -p < setup_database.sql

# Initialize backend
echo "Initializing backend..."
cd backend
node src/config/init.js
cd ..

echo "✅ Database initialization completed!"
echo "Default admin credentials:"
echo "Username: admin"
echo "Password: admin123"
EOF

chmod +x init_db.sh
print_success "Created init_db.sh"

print_success "Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Edit backend/.env with your configuration"
echo "2. Run ./init_db.sh to initialize the database"
echo "3. Run ./start.sh to start the application"
echo ""
echo "📚 For more information, see README.md"
echo ""
print_warning "Remember to change the default admin password after first login!" 