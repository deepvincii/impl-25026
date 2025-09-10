#!/bin/bash

# Real NAMASTE API Load Testing Script
# Tests the actual Dockerized microservice

echo "🏥 NAMASTE API Real Load Testing"
echo "================================="
echo ""

# Check if Docker container is running
echo "🔍 Checking Docker container status..."
if ! docker ps | grep -q "namaste-api-container"; then
    echo "❌ NAMASTE API container is not running!"
    echo "Starting container..."
    cd ..
    docker run -d -p 3002:3001 --name namaste-api-container namaste-api
    cd load-testing
    sleep 5
fi

# Check if API is responding
echo "🔍 Testing API connectivity..."
if ! curl -s http://localhost:3002/ > /dev/null; then
    echo "❌ API is not responding on port 3002"
    echo "Checking container logs..."
    docker logs namaste-api-container --tail 10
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
