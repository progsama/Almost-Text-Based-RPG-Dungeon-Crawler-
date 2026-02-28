import express from 'express'
import pool from '../config/database.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Calculate level from experience
// Formula: level = floor(sqrt(exp / 50)) + 1
// This means: Level 1 = 0-49 exp, Level 2 = 50-199 exp, Level 3 = 200-449 exp, etc.
function calculateLevelFromExp(exp) {
  if (exp < 0) return 1
  return Math.floor(Math.sqrt(exp / 50)) + 1
}

// Get player stats
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id

    const statsResult = await pool.query(
      `SELECT 
        ps.player_level as level,
        ps.exp,
        ps.coins,
        ps.deepest_dungeon_level as "deepestLevel",
        ps.health,
        ps.max_health as "maxHealth",
        ps.equipped_weapon_id as "equippedWeaponId",
        ps.equipped_armor_id as "equippedArmorId"
      FROM player_stats ps
      WHERE ps.user_id = $1`,
      [userId]
    )

    if (statsResult.rows.length === 0) {
      // Create stats if they don't exist
      await pool.query(
        'INSERT INTO player_stats (user_id) VALUES ($1)',
        [userId]
      )
      return res.json({
        success: true,
        stats: {
          level: 1,
          exp: 0,
          coins: 0,
          deepestLevel: 0,
          health: 100,
          maxHealth: 100
        }
      })
    }

    // Format response to ensure level is calculated from exp if needed
    const stats = statsResult.rows[0]
    const calculatedLevel = calculateLevelFromExp(stats.exp)
    
    // If stored level doesn't match calculated level, update it
    if (stats.level !== calculatedLevel) {
      await pool.query(
        'UPDATE player_stats SET player_level = $1 WHERE user_id = $2',
        [calculatedLevel, userId]
      )
      stats.level = calculatedLevel
    }

    res.json({ success: true, stats })
  } catch (error) {
    console.error('Get stats error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Update player stats
router.put('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { level, exp, coins, deepestLevel, health, maxHealth } = req.body

    // Get current stats to compare deepest level
    const currentStatsResult = await pool.query(
      'SELECT deepest_dungeon_level, exp FROM player_stats WHERE user_id = $1',
      [userId]
    )
    const currentDeepestLevel = currentStatsResult.rows[0]?.deepest_dungeon_level || 0
    const currentExp = currentStatsResult.rows[0]?.exp || 0

    const updates = []
    const values = []
    let paramCount = 1

    // Calculate level from exp if exp is being updated
    let calculatedLevel = null
    if (exp !== undefined) {
      calculatedLevel = calculateLevelFromExp(exp)
      updates.push(`exp = $${paramCount++}`)
      values.push(exp)
      // Always update level when exp changes
      updates.push(`player_level = $${paramCount++}`)
      values.push(calculatedLevel)
    } else if (level !== undefined) {
      // If level is explicitly provided, use it
      updates.push(`player_level = $${paramCount++}`)
      values.push(level)
    }

    if (coins !== undefined) {
      updates.push(`coins = $${paramCount++}`)
      values.push(coins)
    }
    
    // Only update deepest level if the new value is greater than or equal to current
    // (>= instead of > to handle case where both are 0 and we want to ensure it's saved)
    if (deepestLevel !== undefined && deepestLevel >= currentDeepestLevel) {
      // Only actually update if it's greater (not just equal) to avoid unnecessary updates
      if (deepestLevel > currentDeepestLevel) {
        updates.push(`deepest_dungeon_level = $${paramCount++}`)
        values.push(deepestLevel)
        console.log(`Updating deepest level from ${currentDeepestLevel} to ${deepestLevel}`)
      } else {
        console.log(`Deepest level unchanged: ${deepestLevel} (current: ${currentDeepestLevel})`)
      }
    }
    
    if (health !== undefined) {
      updates.push(`health = $${paramCount++}`)
      values.push(health)
    }
    if (maxHealth !== undefined) {
      updates.push(`max_health = $${paramCount++}`)
      values.push(maxHealth)
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' })
    }

    values.push(userId)
    const query = `UPDATE player_stats SET ${updates.join(', ')} WHERE user_id = $${paramCount} RETURNING *`

    const result = await pool.query(query, values)

    // Format response to match frontend expectations
    const stats = result.rows[0]
    const responseStats = {
      level: stats.player_level,
      exp: stats.exp,
      coins: stats.coins,
      deepestLevel: stats.deepest_dungeon_level,
      health: stats.health,
      maxHealth: stats.max_health
    }

    res.json({ success: true, stats: responseStats })
  } catch (error) {
    console.error('Update stats error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get inventory (player gear)
router.get('/inventory', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id

    // Get equipped items
    const equippedResult = await pool.query(
      `SELECT equipped_weapon_id, equipped_armor_id 
       FROM player_stats 
       WHERE user_id = $1`,
      [userId]
    )

    const equippedWeaponId = equippedResult.rows[0]?.equipped_weapon_id || null
    const equippedArmorId = equippedResult.rows[0]?.equipped_armor_id || null

    const inventoryResult = await pool.query(
      `SELECT 
        pg.id,
        pg.gear_id,
        pg.upgrade_level as "upgradeLevel",
        pg.purchased_at as "purchasedAt",
        g.name,
        g.type,
        g.description,
        g.stat_bonus as "statBonus",
        g.is_unique as "isUnique",
        CASE 
          WHEN pg.gear_id = $2 THEN true
          WHEN pg.gear_id = $3 THEN true
          ELSE false
        END as equipped
      FROM player_gear pg
      JOIN gear g ON pg.gear_id = g.id
      WHERE pg.user_id = $1
      ORDER BY pg.purchased_at DESC`,
      [userId, equippedWeaponId, equippedArmorId]
    )

    res.json({ success: true, inventory: inventoryResult.rows })
  } catch (error) {
    console.error('Get inventory error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get shop items (all gear)
router.get('/shop', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id

    // Get all gear items
    const gearResult = await pool.query(
      `SELECT 
        id,
        name,
        type,
        description,
        price,
        stat_bonus as "statBonus",
        is_unique as "isUnique"
      FROM gear
      ORDER BY type, price`
    )

    // Get player's owned gear to mark as purchased
    const ownedGearResult = await pool.query(
      'SELECT gear_id FROM player_gear WHERE user_id = $1',
      [userId]
    )

    const ownedGearIds = new Set(ownedGearResult.rows.map(row => row.gear_id))

    // Mark items as purchased if user owns them and flatten stat_bonus
    const shopItems = gearResult.rows.map(item => {
      const statBonus = item.statBonus || {}
      return {
        id: item.id,
        name: item.name,
        type: item.type,
        description: item.description,
        price: item.price,
        isUnique: item.isUnique,
        purchased: ownedGearIds.has(item.id),
        // Flatten stat_bonus for frontend compatibility
        damage: statBonus.attack || statBonus.damage,
        crit: statBonus.crit,
        accuracy: statBonus.accuracy,
        cooldown: statBonus.cooldown,
        defense: statBonus.defense,
        // Keep statBonus for reference
        statBonus: statBonus
      }
    })

    res.json({ success: true, items: shopItems })
  } catch (error) {
    console.error('Get shop items error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Purchase item from shop
router.post('/shop/purchase', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { gearId } = req.body

    if (!gearId) {
      return res.status(400).json({ error: 'Gear ID is required' })
    }

    // Get gear item
    const gearResult = await pool.query(
      'SELECT id, price, is_unique FROM gear WHERE id = $1',
      [gearId]
    )

    if (gearResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' })
    }

    const gear = gearResult.rows[0]

    // Check if user already owns this item (if unique)
    if (gear.is_unique) {
      const existingOwnership = await pool.query(
        'SELECT id FROM player_gear WHERE user_id = $1 AND gear_id = $2',
        [userId, gearId]
      )

      if (existingOwnership.rows.length > 0) {
        return res.status(409).json({ error: 'You already own this item' })
      }
    }

    // Get player coins
    const statsResult = await pool.query(
      'SELECT coins FROM player_stats WHERE user_id = $1',
      [userId]
    )

    if (statsResult.rows.length === 0) {
      return res.status(404).json({ error: 'Player stats not found' })
    }

    const playerCoins = statsResult.rows[0].coins

    if (playerCoins < gear.price) {
      return res.status(400).json({ error: 'Not enough coins' })
    }

    // Start transaction
    await pool.query('BEGIN')

    try {
      // Deduct coins
      await pool.query(
        'UPDATE player_stats SET coins = coins - $1 WHERE user_id = $2',
        [gear.price, userId]
      )

      // Add gear to inventory
      await pool.query(
        'INSERT INTO player_gear (user_id, gear_id) VALUES ($1, $2)',
        [userId, gearId]
      )

      await pool.query('COMMIT')

      res.json({ success: true, message: 'Item purchased successfully' })
    } catch (error) {
      await pool.query('ROLLBACK')
      throw error
    }
  } catch (error) {
    console.error('Purchase item error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Upgrade gear item
router.post('/inventory/upgrade', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { gearId } = req.body

    if (!gearId) {
      return res.status(400).json({ error: 'Gear ID is required' })
    }

    // Get player gear
    const playerGearResult = await pool.query(
      'SELECT upgrade_level FROM player_gear WHERE user_id = $1 AND gear_id = $2',
      [userId, gearId]
    )

    if (playerGearResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found in inventory' })
    }

    const currentLevel = playerGearResult.rows[0].upgrade_level
    const upgradeCost = (currentLevel + 1) * 50

    // Get player coins
    const statsResult = await pool.query(
      'SELECT coins FROM player_stats WHERE user_id = $1',
      [userId]
    )

    const playerCoins = statsResult.rows[0].coins

    if (playerCoins < upgradeCost) {
      return res.status(400).json({ error: 'Not enough coins for upgrade' })
    }

    // Start transaction
    await pool.query('BEGIN')

    try {
      // Deduct coins
      await pool.query(
        'UPDATE player_stats SET coins = coins - $1 WHERE user_id = $2',
        [upgradeCost, userId]
      )

      // Upgrade item
      await pool.query(
        'UPDATE player_gear SET upgrade_level = upgrade_level + 1 WHERE user_id = $1 AND gear_id = $2 RETURNING upgrade_level',
        [userId, gearId]
      )

      await pool.query('COMMIT')

      res.json({ success: true, message: 'Item upgraded successfully' })
    } catch (error) {
      await pool.query('ROLLBACK')
      throw error
    }
  } catch (error) {
    console.error('Upgrade item error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get leaderboard
router.get('/leaderboard', authenticateToken, async (req, res) => {
  try {
    const leaderboardResult = await pool.query(
      `SELECT 
        u.id,
        u.username,
        ps.player_level as level,
        le.deepest_level as "deepestLevel",
        ps.exp,
        le.achieved_at as "achievedAt"
      FROM leaderboard_entries le
      JOIN users u ON le.user_id = u.id
      JOIN player_stats ps ON u.id = ps.user_id
      WHERE u.is_banned = FALSE
      ORDER BY le.deepest_level DESC, le.achieved_at ASC
      LIMIT 100`
    )

    res.json({ success: true, leaderboard: leaderboardResult.rows })
  } catch (error) {
    console.error('Get leaderboard error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Update leaderboard entry (when player reaches new deepest level)
router.post('/leaderboard/update', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { deepestLevel } = req.body

    if (deepestLevel === undefined || deepestLevel < 0) {
      return res.status(400).json({ error: 'Valid deepest level is required' })
    }

    // Get current deepest level
    const currentResult = await pool.query(
      'SELECT deepest_level FROM leaderboard_entries WHERE user_id = $1',
      [userId]
    )

    if (currentResult.rows.length === 0) {
      // Create new entry
      await pool.query(
        'INSERT INTO leaderboard_entries (user_id, deepest_level) VALUES ($1, $2)',
        [userId, deepestLevel]
      )
    } else {
      const currentLevel = currentResult.rows[0].deepest_level
      // Only update if new level is deeper
      if (deepestLevel > currentLevel) {
        await pool.query(
          'UPDATE leaderboard_entries SET deepest_level = $1, achieved_at = CURRENT_TIMESTAMP WHERE user_id = $2',
          [deepestLevel, userId]
        )
      }
    }

    // Also update player_stats
    await pool.query(
      'UPDATE player_stats SET deepest_dungeon_level = $1 WHERE user_id = $2',
      [deepestLevel, userId]
    )

    res.json({ success: true, message: 'Leaderboard updated' })
  } catch (error) {
    console.error('Update leaderboard error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Equip item
router.post('/inventory/equip', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { gearId } = req.body

    if (!gearId) {
      return res.status(400).json({ error: 'Gear ID is required' })
    }

    // Verify user owns this gear
    const ownershipResult = await pool.query(
      'SELECT gear_id, gear.type FROM player_gear pg JOIN gear ON pg.gear_id = gear.id WHERE pg.user_id = $1 AND pg.gear_id = $2',
      [userId, gearId]
    )

    if (ownershipResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found in inventory' })
    }

    const gearType = ownershipResult.rows[0].type

    // Update equipped item based on type
    if (gearType === 'weapon') {
      // Unequip other weapons by setting equipped_weapon_id
      await pool.query(
        'UPDATE player_stats SET equipped_weapon_id = $1 WHERE user_id = $2',
        [gearId, userId]
      )
    } else if (gearType === 'armor') {
      // Unequip other armor by setting equipped_armor_id
      await pool.query(
        'UPDATE player_stats SET equipped_armor_id = $1 WHERE user_id = $2',
        [gearId, userId]
      )
    } else {
      return res.status(400).json({ error: 'Item type cannot be equipped' })
    }

    res.json({ success: true, message: 'Item equipped successfully' })
  } catch (error) {
    console.error('Equip item error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Unequip item
router.post('/inventory/unequip', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { gearId } = req.body

    if (!gearId) {
      return res.status(400).json({ error: 'Gear ID is required' })
    }

    // Get gear type
    const gearResult = await pool.query(
      'SELECT type FROM gear WHERE id = $1',
      [gearId]
    )

    if (gearResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' })
    }

    const gearType = gearResult.rows[0].type

    // Unequip based on type
    if (gearType === 'weapon') {
      await pool.query(
        'UPDATE player_stats SET equipped_weapon_id = NULL WHERE user_id = $1 AND equipped_weapon_id = $2',
        [userId, gearId]
      )
    } else if (gearType === 'armor') {
      await pool.query(
        'UPDATE player_stats SET equipped_armor_id = NULL WHERE user_id = $1 AND equipped_armor_id = $2',
        [userId, gearId]
      )
    } else {
      return res.status(400).json({ error: 'Item type cannot be unequipped' })
    }

    res.json({ success: true, message: 'Item unequipped successfully' })
  } catch (error) {
    console.error('Unequip item error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Start dungeon (placeholder for future dungeon logic)
router.post('/dungeon/start', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { isMultiplayer, partyId } = req.body

    // Get player stats
    const statsResult = await pool.query(
      'SELECT deepest_dungeon_level FROM player_stats WHERE user_id = $1',
      [userId]
    )

    const deepestLevel = statsResult.rows[0]?.deepest_dungeon_level || 0
    const nextLevel = deepestLevel + 1

    // TODO: Generate dungeon rooms, monsters, etc.
    // For now, return a simple response
    res.json({
      success: true,
      dungeon: {
        id: Date.now(),
        level: nextLevel,
        rooms: [
          { id: 1, type: 'loot', name: 'Treasure Room', description: 'A room filled with chests' },
          { id: 2, type: 'monster', name: 'Goblin Den', description: 'Watch out for goblins!' },
          { id: 3, type: 'boss', name: 'Boss Chamber', description: 'The final challenge' }
        ]
      }
    })
  } catch (error) {
    console.error('Start dungeon error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

