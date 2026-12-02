#!/bin/bash

# Clarify Platform Deployment Script
echo "🚀 Deploying Clarify Platform..."

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📋 Creating environment file..."
    cp .env.example .env.local
    echo "⚠️  Please add your API keys to .env.local before running the app"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install --legacy-peer-deps

# Type check
echo "🔍 Running type check..."
npm run type-check

# Build the app
echo "🔨 Building application..."
npm run build

# Build CLI tool
echo "🛠️  Building CLI tool..."
cd cli && npm install && npm run build && cd ..

echo "✅ Deployment complete!"
echo ""
echo "🎉 Clarify Platform is ready!"
echo ""
echo "Next steps:"
echo "1. Add your AI API key to .env.local (get free Gemini key from https://makersuite.google.com/app/apikey)"
echo "2. Run: npm run dev"
echo "3. Open: http://localhost:3000"
echo ""
echo "Happy coding! 🚀"
