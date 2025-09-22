#!/bin/bash

# Local NAMASTE API Load Testing Script
# Tests the local Node.js server (no Docker required)

echo "🏥 NAMASTE API Local Load Testing"
echo "=================================="
echo ""

# Check if API is responding on local port
echo "🔍 Testing API connectivity on localhost:3001..."
if ! curl -s http://localhost:3001/ > /dev/null; then
    echo "❌ API is not responding on port 3001"
    echo "Please start your API server first:"
    echo "  cd .. && npm start"
    echo "  or"
    echo "  cd .. && node api.js"
    exit 1
fi

echo "✅ NAMASTE API is running and responding"
echo ""

# Create results directory
mkdir -p results/$(date +%Y%m%d_%H%M%S)
RESULTS_DIR="results/$(date +%Y%m%d_%H%M%S)"

echo "📊 Results will be saved to: $RESULTS_DIR"
echo ""

# Test 1: Quick 30-second test
echo "🚀 Running Quick 30-Second Test..."
artillery run real-api-quick-test.yml --output $RESULTS_DIR/quick-test.json

# Generate HTML report for quick test
echo "📊 Generating Quick Test Report..."
node generate-html-report.js $RESULTS_DIR/quick-test.json $RESULTS_DIR/quick-test.html

echo "✅ Quick test completed!"
echo ""

# Ask if user wants to run comprehensive test
echo "🤔 Would you like to run a comprehensive 4-minute load test? (y/n)"
read -r response
if [[ "$response" =~ ^[Yy]$ ]]; then
    echo "🚀 Running Comprehensive Load Test (4 minutes)..."
    artillery run real-api-load-test.yml --output $RESULTS_DIR/comprehensive-test.json
    
    # Generate HTML report for comprehensive test
    echo "📊 Generating Comprehensive Test Report..."
    node generate-html-report.js $RESULTS_DIR/comprehensive-test.json $RESULTS_DIR/comprehensive-test.html
    
    echo "✅ Comprehensive test completed!"
fi

echo ""
echo "🎉 Load Testing Complete!"
echo "📁 Results: $RESULTS_DIR"
echo "🌐 Quick Test Report: $RESULTS_DIR/quick-test.html"
if [[ "$response" =~ ^[Yy]$ ]]; then
    echo "🌐 Comprehensive Report: $RESULTS_DIR/comprehensive-test.html"
fi
echo ""
echo "🏆 Real API performance data ready for hackathon judges!"




