import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/database.js'

const router = express.Router()

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' })
    }

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User with this email or username already exists' })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, is_moderator, created_at',
      [username, email, passwordHash]
    )

    const user = userResult.rows[0]

    // Create initial player stats
    await pool.query(
      'INSERT INTO player_stats (user_id) VALUES ($1)',
      [user.id]
    )

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, is_moderator: user.is_moderator },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.is_moderator ? 'moderator' : 'player'
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    
    // Provide more specific error messages
    if (error.code === '23505') {
      // PostgreSQL unique constraint violation
      return res.status(409).json({ error: 'User with this email or username already exists' })
    } else if (error.code === '23503') {
      // Foreign key constraint violation
      return res.status(500).json({ error: 'Database constraint error. Please contact support.' })
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      // Database connection error
      console.error('Database connection failed:', error.message)
      return res.status(500).json({ error: 'Database connection failed. Please check server configuration.' })
    }
    
    // Generic error
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'development' 
        ? `Internal server error: ${error.message}` 
        : 'Internal server error' 
    })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    // Find user
    const userResult = await pool.query(
      'SELECT id, username, email, password_hash, is_moderator, is_banned FROM users WHERE email = $1',
      [email]
    )

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const user = userResult.rows[0]

    // Check if banned
    if (user.is_banned) {
      return res.status(403).json({ error: 'Account is banned' })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, is_moderator: user.is_moderator },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.is_moderator ? 'moderator' : 'player'
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Verify token and get user info
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({ error: 'Token required' })
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid or expired token' })
      }

      // Get fresh user data
      const userResult = await pool.query(
        'SELECT id, username, email, is_moderator, is_banned FROM users WHERE id = $1',
        [decoded.id]
      )

      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' })
      }

      const user = userResult.rows[0]

      if (user.is_banned) {
        return res.status(403).json({ error: 'Account is banned' })
      }

      res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.is_moderator ? 'moderator' : 'player'
        }
      })
    })
  } catch (error) {
    console.error('Verify token error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

