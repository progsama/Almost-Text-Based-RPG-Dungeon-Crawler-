<template>
  <div class="container">
    <h1>Shopping</h1>
    
    <div class="main-frame">
      <div class="content-frame">
        <div class="player-stats">
          Coins: {{ playerStats.coins }}  Exp: {{ playerStats.exp }}
        </div>

        <div class="shop-items">
          <div 
            v-for="item in shopItems" 
            :key="item.id"
            class="shop-item"
          >
            <div 
              class="item-info"
              :data-item-name="item.name"
              :data-item-type="item.type"
              :data-atk="item.damage"
              :data-defense="item.defense"
              :data-cost="item.price ? `$${item.price}` : ''"
            >
              <div class="item-name">{{ item.name }}</div>
              <div class="item-cost">cost: {{ item.price ? `$${item.price}` : '___' }}</div>
            </div>
            <button class="action-btn view" @click="showItemStats(item)">View</button>
            <button 
              class="action-btn"
              :class="{ 'sold-out': item.purchased || !item.price, 'buy-primary': !item.purchased && item.price && playerStats.coins >= item.price }"
              @click="purchaseItem(item)"
              :disabled="item.purchased || !item.price || playerStats.coins < item.price"
            >
              {{ item.purchased || !item.price ? 'sold out' : 'buy' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Item Stats Modal -->
    <div 
      v-if="selectedItem" 
      class="modal-overlay active" 
      @click="closeItemModal"
    >
      <div class="modal-content" @click.stop>
        <button class="modal-close" @click="closeItemModal">×</button>
        <div class="modal-header">
          ╔═══════════════════════════════╗<br>
          ║        ITEM STATS              ║<br>
          ╚═══════════════════════════════╝
        </div>
        <div class="modal-details">
          <div class="modal-detail-row">
            <span class="modal-detail-label">Item Name:</span>
            <span class="modal-detail-value">{{ selectedItem.name }}</span>
          </div>
          <div v-if="selectedItem.price" class="modal-detail-row">
            <span class="modal-detail-label">Cost:</span>
            <span class="modal-detail-value">${{ selectedItem.price }}</span>
          </div>
          <div v-if="selectedItem.type === 'weapon' && selectedItem.damage" class="modal-detail-row">
            <span class="modal-detail-label">ATK Damage:</span>
            <span class="modal-detail-value">{{ selectedItem.damage }}</span>
          </div>
          <div v-if="selectedItem.type === 'weapon' && selectedItem.crit" class="modal-detail-row">
            <span class="modal-detail-label">Crit chance:</span>
            <span class="modal-detail-value">{{ selectedItem.crit }}%</span>
          </div>
          <div v-if="selectedItem.type === 'weapon' && selectedItem.accuracy" class="modal-detail-row">
            <span class="modal-detail-label">Accuracy:</span>
            <span class="modal-detail-value">{{ selectedItem.accuracy }}%</span>
          </div>
          <div v-if="selectedItem.type === 'weapon' && selectedItem.cooldown" class="modal-detail-row">
            <span class="modal-detail-label">Cooldown:</span>
            <span class="modal-detail-value">{{ selectedItem.cooldown }}</span>
          </div>
          <div v-if="selectedItem.type === 'armor' && selectedItem.defense" class="modal-detail-row">
            <span class="modal-detail-label">Defense:</span>
            <span class="modal-detail-value">reduce enemy damage by {{ typeof selectedItem.defense === 'string' ? selectedItem.defense : selectedItem.defense + '%' }}</span>
          </div>
          <div v-if="selectedItem.type === 'armor' && selectedItem.level" class="modal-detail-row">
            <span class="modal-detail-label">Level:</span>
            <span class="modal-detail-value">{{ selectedItem.level }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const gameStore = useGameStore()
const authStore = useAuthStore()

// Use storeToRefs to ensure reactivity
const { playerStats, shopItems } = storeToRefs(gameStore)
const selectedItem = ref(null)

const showItemStats = (item) => {
  selectedItem.value = item
}

const closeItemModal = () => {
  selectedItem.value = null
}

const purchaseItem = async (item) => {
  // Check if item can be purchased
  if (item.purchased || !item.price) {
    return
  }
  
  // Check if player has enough coins
  if (playerStats.value.coins < item.price) {
    alert(`Not enough coins! You need ${item.price} coins but only have ${playerStats.value.coins}.`)
    return
  }
  
  // Attempt purchase
  const result = await gameStore.purchaseItem(item.id)
  
  if (result.success) {
    item.purchased = true
    alert(`Successfully purchased ${item.name}!`)
  } else {
    // Show error message to user
    const errorMsg = result.error || 'Failed to purchase item. Please try again.'
    alert(`Purchase failed: ${errorMsg}`)
    console.error('Purchase error:', result.error)
  }
}

const checkModeratorAccess = () => {
  if (authStore.isModerator) {
    router.push('/moderator')
  } else {
    const password = prompt('Enter moderator password:')
    if (password === '123') {
      router.push('/moderator')
    } else if (password !== null) {
      alert('Incorrect password. Access denied.')
    }
  }
}

onMounted(async () => {
  // Always fetch fresh stats from database when shop loads
  await gameStore.fetchPlayerStats()
  await gameStore.fetchShopItems()
  
  // Debug: Log current stats
  console.log('Shop loaded - Player stats:', {
    coins: playerStats.value.coins,
    exp: playerStats.value.exp,
    level: playerStats.value.level
  })
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  color: #000;
  font-size: larger;
  margin-bottom: 20px;
  font-weight: normal;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.main-frame {
  border: 3px solid #000;
  padding: 20px;
  background-color: #f5f5f5;
}

.content-frame {
  border: 2px solid #000;
  padding: 30px;
  background-color: #f5f5f5;
  min-height: 500px;
  position: relative;
}

.player-stats {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 10px 20px;
  border: 1px solid #000;
  background-color: #f5f5f5;
  font-size: 14px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.shop-items {
  display: grid;
  gap: 15px;
  max-width: 700px;
}

.shop-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.item-info {
  padding: 10px 15px;
  border: 1px solid #000;
  background-color: #f5f5f5;
  min-width: 200px;
}

.item-name {
  color: #000;
  font-size: 14px;
  margin-bottom: 5px;
  font-weight: bold;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.item-cost {
  color: #000;
  font-size: 12px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.action-btn {
  padding: 8px 20px;
  border: 1px solid #000;
  background-color: #e4e4e4;
  color: #000;
  cursor: pointer;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 12px;
  min-width: 80px;
  transition: all 0.2s ease;
}

.action-btn:hover:not(:disabled) {
  background-color: #d4d4d4;
}

.action-btn.sold-out {
  background-color: #ccc;
  color: #666;
  cursor: not-allowed;
}

.action-btn.buy-primary {
  background-color: #e4e4e4;
  color: #000;
}

.action-btn.buy-primary:hover {
  background-color: #d4d4d4;
}

.action-btn.view {
  background-color: #e4e4e4;
  color: #000;
}

.action-btn.view:hover {
  background-color: #d4d4d4;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  justify-content: center;
  align-items: center;
}

.modal-overlay.active {
  display: flex;
}

.modal-content {
  background-color: #f5f5f5;
  border: 1px solid #000;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  position: relative;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.modal-header {
  text-align: center;
  font-size: 18px;
  margin-bottom: 20px;
  border-bottom: 2px solid #000;
  padding-bottom: 10px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  white-space: pre-line;
}

.modal-close {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #e4e4e4;
  border: 1px solid #000;
  padding: 5px 15px;
  cursor: pointer;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 14px;
  transition: all 0.2s ease;
  color: #000;
}

.modal-close:hover {
  background-color: #d4d4d4;
}

.modal-details {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-detail-row {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border: 1px solid #000;
  background-color: #f5f5f5;
}

.modal-detail-label {
  font-weight: bold;
  color: #000;
}

.modal-detail-value {
  color: #000;
}
</style>
