#!/bin/bash

echo "RTX 50-Series Setup Wizard - Installation Script"
echo "================================================"

echo "Installing dependencies..."
npm install

echo ""
echo "Building the application..."
npm run build

echo ""
echo "Installation complete!"
echo ""
echo "To start the development server, run:"
echo "  npm run dev"
echo ""
echo "To build for production, run:"
echo "  npm run build"
echo ""
