import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Read package.json to get version info
    const packagePath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    // Get file modification time for last updated
    const stats = fs.statSync(packagePath);
    const lastUpdated = stats.mtime.toISOString().split('T')[0];
    
    return NextResponse.json({
      success: true,
      version: packageJson.version || '1.0.0',
      lastUpdated: lastUpdated,
      name: packageJson.name || 'HVC Portal',
      description: packageJson.description || 'Healthcare Video Content Portal',
      buildTime: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    console.error('Error reading version info:', error);
    
    // Fallback response
    return NextResponse.json({
      success: true,
      version: '1.0.0',
      lastUpdated: new Date().toISOString().split('T')[0],
      name: 'HVC Portal',
      description: 'Healthcare Video Content Portal',
      buildTime: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  }
}