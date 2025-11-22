#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Version update script for HVC Portal
function updateVersion(newVersion) {
  try {
    const packagePath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    const oldVersion = packageJson.version;
    packageJson.version = newVersion;
    
    // Update package.json
    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + '\n');
    
    console.log(`✅ Version updated from ${oldVersion} to ${newVersion}`);
    console.log(`📅 Updated on: ${new Date().toLocaleString()}`);
    
    return true;
  } catch (error) {
    console.error('❌ Error updating version:', error.message);
    return false;
  }
}

// Get version from command line arguments
const newVersion = process.argv[2];

if (!newVersion) {
  console.log('Usage: node update-version.js <new-version>');
  console.log('Examples:');
  console.log('  node update-version.js 1.0.1');
  console.log('  node update-version.js 1.1.0');
  console.log('  node update-version.js 2.0.0');
  process.exit(1);
}

// Validate version format (semantic versioning)
const versionRegex = /^\d+\.\d+\.\d+$/;
if (!versionRegex.test(newVersion)) {
  console.error('❌ Invalid version format. Use semantic versioning (e.g., 1.0.1)');
  process.exit(1);
}

// Update the version
if (updateVersion(newVersion)) {
  console.log('🎉 Version update completed successfully!');
  console.log('💡 Don\'t forget to commit and deploy your changes.');
} else {
  process.exit(1);
}
