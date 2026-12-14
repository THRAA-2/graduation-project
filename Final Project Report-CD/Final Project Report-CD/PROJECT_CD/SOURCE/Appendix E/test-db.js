// Simple database connection test for Windows debugging
import dotenv from 'dotenv';
dotenv.config();

console.log('=== Environment Variables Debug ===');
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('DATABASE_URL preview:', process.env.DATABASE_URL ? 
  process.env.DATABASE_URL.substring(0, 30) + '...' : 'MISSING');
console.log('NODE_ENV:', process.env.NODE_ENV);

if (!process.env.DATABASE_URL) {
  console.log('❌ DATABASE_URL is missing from environment');
  console.log('Current working directory:', process.cwd());
  console.log('Looking for .env file...');
  
  import fs from 'fs';
  if (fs.existsSync('.env')) {
    console.log('✅ .env file exists');
    const envContent = fs.readFileSync('.env', 'utf8');
    console.log('✅ .env file contains DATABASE_URL:', envContent.includes('DATABASE_URL'));
  } else {
    console.log('❌ .env file not found in current directory');
  }
} else {
  console.log('✅ DATABASE_URL is loaded successfully');
  
  // Test actual connection
  try {
    const { Pool } = await import('@neondatabase/serverless');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const client = await pool.connect();
    console.log('✅ Database connection successful');
    client.release();
  } catch (error) {
    console.log('❌ Database connection failed:', error.message);
  }
}