#!/bin/bash

# Exit on error
set -e

echo "🚀 Starting FinTech AI Advisor Frontend..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the development server
echo "🌐 Starting Vite development server..."
npm run dev
