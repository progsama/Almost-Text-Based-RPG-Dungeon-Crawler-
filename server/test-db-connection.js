import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'rpg_db',
  user: process.env.DB_USER || 'rpg_user',
  password: process.env.DB_PASSWORD,
})

console.log('🔍 Testing database connection...')
console.log('📋 Configuration:')
console.log('   Host:', process.env.DB_HOST || 'localhost')
console.log('   Port:', process.env.DB_PORT || 5432)
console.log('   Database:', process.env.DB_NAME || 'rpg_db')
console.log('   User:', process.env.DB_USER || 'rpg_user')
console.log('   Password:', process.env.DB_PASSWORD ? '***SET***' : '❌ NOT SET')
console.log('')

pool.query('SELECT NOW() as current_time, version() as pg_version', (err, res) => {
  if (err) {
    console.error('❌ Connection FAILED!')
    console.error('')
    console.error('Error details:')
    console.error('   Message:', err.message)
    console.error('   Code:', err.code)
    console.error('')
    
    // Provide specific guidance based on error code
    if (err.code === 'ECONNREFUSED') {
      console.error('💡 Solution: PostgreSQL is not running or wrong port')
      console.error('   → Check Windows Services (services.msc)')
      console.error('   → Start PostgreSQL service')
      console.error('   → Verify port in .env matches PostgreSQL port')
    } else if (err.code === '28P01') {
      console.error('💡 Solution: Wrong password or user does not exist')
      console.error('   → Check DB_PASSWORD in .env file')
      console.error('   → Verify user exists: CREATE USER rpg_user WITH PASSWORD \'your_password\';')
    } else if (err.code === '3D000') {
      console.error('💡 Solution: Database does not exist')
      console.error('   → Create database: CREATE DATABASE rpg_db;')
    } else if (err.code === 'ENOTFOUND') {
      console.error('💡 Solution: Cannot resolve hostname')
      console.error('   → Check DB_HOST in .env (should be "localhost")')
    } else {
      console.error('💡 Check:')
      console.error('   → PostgreSQL service is running')
      console.error('   → .env file has correct credentials')
      console.error('   → Database and user exist')
    }
    
    process.exit(1)
  } else {
    console.log('✅ Connection SUCCESSFUL!')
    console.log('')
    console.log('📊 Server Information:')
    console.log('   Current Time:', res.rows[0].current_time)
    console.log('   PostgreSQL Version:', res.rows[0].pg_version.split(',')[0])
    console.log('')
    console.log('🎉 Database is ready!')
    console.log('   You can now restart your backend server.')
  }
  
  pool.end()
})

