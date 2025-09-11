#!/bin/bash

echo "🚀 Setting up SpamSafe Analyzer Database..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please copy env.example to .env and configure your database settings."
    exit 1
fi

# Load environment variables
source .env

echo "📊 Database Configuration:"
echo "   Host: ${DB_HOST:-localhost}"
echo "   Port: ${DB_PORT:-3306}"
echo "   Database: ${DB_NAME:-spamsafe_db}"
echo "   User: ${DB_USER:-spamsafe_user}"

echo ""
echo "🔧 Running database migrations..."
npm run db:migrate

if [ $? -eq 0 ]; then
    echo "✅ Migrations completed successfully"
else
    echo "❌ Migrations failed"
    exit 1
fi

echo ""
echo "🌱 Running database seeders..."
npm run db:seed

if [ $? -eq 0 ]; then
    echo "✅ Seeders completed successfully"
else
    echo "❌ Seeders failed"
    exit 1
fi

echo ""
echo "🎉 Database setup completed!"
echo ""
echo "📋 Default Admin Account:"
echo "   Username: admin"
echo "   Email: admin@spamsafe.com"
echo "   Password: admin123"
echo ""
echo "⚠️  Please change the default password after first login!" 