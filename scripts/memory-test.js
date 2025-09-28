#!/usr/bin/env node

/**
 * Memory Usage Test Script
 * 
 * This script helps you monitor memory usage during AI service initialization
 * and provides recommendations for optimal batch sizes.
 */

const { AISearchService } = require('../services/aiService.js');

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getMemoryUsage() {
    const used = process.memoryUsage();
    return {
        rss: formatBytes(used.rss), // Resident Set Size
        heapTotal: formatBytes(used.heapTotal),
        heapUsed: formatBytes(used.heapUsed),
        external: formatBytes(used.external),
        arrayBuffers: formatBytes(used.arrayBuffers)
    };
}

async function testMemoryUsage() {
    console.log('🧠 Memory Usage Test for AI Service');
    console.log('=====================================\n');
    
    console.log('Initial memory usage:');
    console.log(getMemoryUsage());
    console.log('');
    
    console.log('Starting AI Service initialization...');
    const startTime = Date.now();
    
    try {
        const aiService = await AISearchService.getInstance();
        const endTime = Date.now();
        
        console.log('\n✅ AI Service initialized successfully!');
        console.log(`⏱️  Initialization time: ${endTime - startTime}ms`);
        console.log(`📊 Status:`, aiService.getStatus());
        
        console.log('\nFinal memory usage:');
        console.log(getMemoryUsage());
        
        console.log('\n💡 Recommendations:');
        console.log('- If memory usage is still high, try reducing AI_BATCH_SIZE in your .env file');
        console.log('- For very large datasets, consider using a smaller batch size (e.g., 5 or 3)');
        console.log('- Monitor memory usage during file uploads to ensure it stays within limits');
        
    } catch (error) {
        console.error('❌ Error during initialization:', error.message);
        console.log('\nFinal memory usage after error:');
        console.log(getMemoryUsage());
    }
}

// Run the test
if (require.main === module) {
    testMemoryUsage().catch(console.error);
}

module.exports = { testMemoryUsage, getMemoryUsage };
