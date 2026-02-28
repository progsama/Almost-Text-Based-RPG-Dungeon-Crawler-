import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../utils/api'

export const useGameStore = defineStore('game', () => {
  const playerStats = ref({
    level: 1,
    exp: 0,
    coins: 0,
    health: 100,
    maxHealth: 100,
    deepestLevel: 0
  })
  
  const inventory = ref([])
  const currentDungeon = ref(null)
  const currentRoom = ref(null)
  const party = ref([])
  const leaderboard = ref([])
  const shopItems = ref([])
  const isLoading = ref(false)

  const currentHealth = computed(() => playerStats.value.health)
  const currentExp = computed(() => playerStats.value.exp)
  const currentCoins = computed(() => playerStats.value.coins)
  const currentLevel = computed(() => playerStats.value.level)

  // Fetch player stats
  const fetchPlayerStats = async () => {
    try {
      const response = await api.get('/game/stats')
      if (response.data.success) {
        playerStats.value = response.data.stats
      }
    } catch (error) {
      console.error('Failed to fetch player stats:', error)
    }
  }

  // Fetch inventory
  const fetchInventory = async () => {
    try {
      const response = await api.get('/game/inventory')
      if (response.data.success) {
        inventory.value = response.data.inventory
      }
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
    }
  }

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    isLoading.value = true
    try {
      const response = await api.get('/game/leaderboard')
      if (response.data.success) {
        leaderboard.value = response.data.leaderboard
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
    } finally {
      isLoading.value = false
    }
  }

  // Fetch shop items
  const fetchShopItems = async () => {
    try {
      const response = await api.get('/game/shop')
      if (response.data.success) {
        shopItems.value = response.data.items
      }
    } catch (error) {
      console.error('Failed to fetch shop items:', error)
    }
  }

  // Start new dungeon
  const startDungeon = async (isMultiplayer = false, partyId = null) => {
    isLoading.value = true
    try {
      const response = await api.post('/game/dungeon/start', { isMultiplayer, partyId })
      if (response.data.success) {
        currentDungeon.value = response.data.dungeon
        currentRoom.value = response.data.dungeon.rooms[0]
        return { success: true, dungeon: response.data.dungeon }
      } else {
        return { success: false, error: response.data.error || 'Failed to start dungeon' }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to start dungeon' 
      }
    } finally {
      isLoading.value = false
    }
  }

  // Move to next room
  const moveToNextRoom = async (roomId) => {
    const room = currentDungeon.value?.rooms?.find(r => r.id === roomId)
    if (room) {
      currentRoom.value = room
      return { success: true, room }
    }
    
    return { 
      success: false, 
      error: 'Room not found' 
    }
  }

  // Purchase item from shop
  const purchaseItem = async (itemId) => {
    try {
      const response = await api.post('/game/shop/purchase', { gearId: itemId })
      if (response.data.success) {
        // Refresh stats and shop items
        await fetchPlayerStats()
        await fetchShopItems()
        await fetchInventory()
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Purchase failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Purchase failed' 
      }
    }
  }

  // Upgrade item
  const upgradeItem = async (itemId) => {
    try {
      const response = await api.post('/game/inventory/upgrade', { gearId: itemId })
      if (response.data.success) {
        // Refresh stats and inventory
        await fetchPlayerStats()
        await fetchInventory()
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Upgrade failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Upgrade failed' 
      }
    }
  }

  // Equip item
  const equipItem = async (itemId) => {
    try {
      const response = await api.post('/game/inventory/equip', { gearId: itemId })
      if (response.data.success) {
        // Refresh stats and inventory to get updated equipped status
        await fetchPlayerStats()
        await fetchInventory()
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Equip failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Equip failed' 
      }
    }
  }

  // Unequip item
  const unequipItem = async (itemId) => {
    try {
      const response = await api.post('/game/inventory/unequip', { gearId: itemId })
      if (response.data.success) {
        // Refresh stats and inventory
        await fetchPlayerStats()
        await fetchInventory()
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Unequip failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Unequip failed' 
      }
    }
  }

  // Create party (placeholder - to be implemented in backend)
  const createParty = async () => {
    // TODO: Implement party creation API endpoint
    const mockParty = {
      id: Date.now(),
      leader: 'CurrentUser',
      members: ['CurrentUser'],
      maxMembers: 5
    }
    
    party.value = mockParty
    return { success: true, party: mockParty }
  }

  // Join party (placeholder - to be implemented in backend)
  const joinParty = async (partyId) => {
    // TODO: Implement party join API endpoint
    const mockParty = {
      id: partyId,
      leader: 'OtherPlayer',
      members: ['OtherPlayer', 'CurrentUser'],
      maxMembers: 5
    }
    
    party.value = mockParty
    return { success: true, party: mockParty }
  }

  // Leave party (placeholder - to be implemented in backend)
  const leaveParty = async () => {
    // TODO: Implement party leave API endpoint
    party.value = []
    return { success: true }
  }

  return {
    playerStats,
    inventory,
    currentDungeon,
    currentRoom,
    party,
    leaderboard,
    shopItems,
    isLoading,
    currentHealth,
    currentExp,
    currentCoins,
    currentLevel,
    fetchPlayerStats,
    fetchInventory,
    fetchLeaderboard,
    fetchShopItems,
    startDungeon,
    moveToNextRoom,
    purchaseItem,
    upgradeItem,
    equipItem,
    unequipItem,
    createParty,
    joinParty,
    leaveParty
  }
})

