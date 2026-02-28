import express from 'express'
import pool from '../config/database.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id

    const userResult = await pool.query(
      'SELECT id, username, email, is_moderator, created_at FROM users WHERE id = $1',
      [userId]
    )

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ success: true, user: userResult.rows[0] })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { username, email } = req.body

    // Check if username or email already exists (excluding current user)
    if (username) {
      const usernameCheck = await pool.query(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [username, userId]
      )
      if (usernameCheck.rows.length > 0) {
        return res.status(409).json({ error: 'Username already taken' })
      }
    }

    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, userId]
      )
      if (emailCheck.rows.length > 0) {
        return res.status(409).json({ error: 'Email already taken' })
      }
    }

    // Build update query dynamically
    const updates = []
    const values = []
    let paramCount = 1

    if (username) {
      updates.push(`username = $${paramCount++}`)
      values.push(username)
    }

    if (email) {
      updates.push(`email = $${paramCount++}`)
      values.push(email)
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' })
    }

    values.push(userId)
    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, username, email, is_moderator`

    const result = await pool.query(query, values)

    res.json({
      success: true,
      user: result.rows[0]
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

