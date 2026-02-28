<template>
  <div class="lobby-container">
    <div class="lobby-header">
      <h1 class="text-3xl font-bold mb-4">Welcome to the Lobby, {{ user?.username }}!</h1>
      <p class="text-lg text-gray-300">Choose your next adventure</p>
    </div>
    
    <!-- Player Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon">⚔️</div>
        <div class="stat-info">
          <div class="stat-label">Level</div>
          <div class="stat-value">{{ playerStats.level }}</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">💎</div>
        <div class="stat-info">
          <div class="stat-label">Coins</div>
          <div class="stat-value">{{ playerStats.coins }}</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">🏆</div>
        <div class="stat-info">
          <div class="stat-label">Deepest Level</div>
          <div class="stat-value">{{ playerStats.deepestLevel }}</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">❤️</div>
        <div class="stat-info">
          <div class="stat-label">Health</div>
          <div class="stat-value">{{ playerStats.health }}/{{ playerStats.maxHealth }}</div>
        </div>
      </div>
    </div>
    
    <!-- Main Navigation -->
    <div class="navigation-grid">
      <!-- Dungeon Entry -->
      <div class="nav-card dungeon-card">
        <div class="nav-icon">🏰</div>
        <h3 class="nav-title">Enter Dungeon</h3>
        <p class="nav-description">Explore procedurally generated dungeons and battle monsters</p>
        
        <div class="dungeon-options">
          <button 
            @click="startSoloDungeon" 
            class="btn btn-primary"
            :disabled="isLoading"
          >
            Solo Adventure
          </button>
          
          <button 
            @click="showPartyModal = true" 
            class="btn btn-warning"
          >
            Party Mode (2-5 players)
          </button>
        </div>
      </div>
      
      <!-- Shop -->
      <div class="nav-card shop-card">
        <div class="nav-icon">🛒</div>
        <h3 class="nav-title">Shop</h3>
        <p class="nav-description">Spend your coins on weapons, armor, and support items</p>
        <router-link to="/shop" class="btn btn-success">Visit Shop</router-link>
      </div>
      
      <!-- Inventory -->
      <div class="nav-card inventory-card">
        <div class="nav-icon">🎒</div>
        <h3 class="nav-title">Inventory</h3>
        <p class="nav-description">View and upgrade your equipment</p>
        <router-link to="/inventory" class="btn btn-primary">Open Inventory</router-link>
      </div>
      
      <!-- Leaderboard -->
      <div class="nav-card leaderboard-card">
        <div class="nav-icon">🏆</div>
        <h3 class="nav-title">Leaderboard</h3>
        <p class="nav-description">See how you rank against other adventurers</p>
        <router-link to="/leaderboard" class="btn btn-warning">View Rankings</router-link>
      </div>
      
      <!-- Profile -->
      <div class="nav-card profile-card">
        <div class="nav-icon">👤</div>
        <h3 class="nav-title">Profile</h3>
        <p class="nav-description">View and edit your player profile</p>
        <router-link to="/profile" class="btn btn-primary">View Profile</router-link>
      </div>
      
      <!-- Moderator (if applicable) -->
      <div v-if="isModerator" class="nav-card moderator-card">
        <div class="nav-icon">🛡️</div>
        <h3 class="nav-title">Moderator Panel</h3>
        <p class="nav-description">Manage users and enforce fair play</p>
        <router-link to="/moderator" class="btn btn-danger">Moderator Tools</router-link>
      </div>
    </div>
    
    <!-- Party Modal -->
    <div v-if="showPartyModal" class="modal-overlay" @click="showPartyModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Create or Join Party</h3>
          <button @click="showPartyModal = false" class="modal-close">&times;</button>
        </div>
        
        <div class="modal-body">
          <div class="party-options">
            <button @click="createParty" class="btn btn-primary mb-4">
              Create New Party
            </button>
            
            <div class="join-party-section">
              <h4 class="text-lg font-semibold mb-2">Join Existing Party</h4>
              <div class="form-group">
                <input
                  v-model="partyId"
                  type="text"
                  class="form-input"
                  placeholder="Enter Party ID"
                />
              </div>
              <button @click="joinParty" class="btn btn-warning">
                Join Party
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useGameStore } from '../stores/game'

const router = useRouter()
const authStore = useAuthStore()
const gameStore = useGameStore()

const user = authStore.user
const playerStats = gameStore.playerStats
const isLoading = gameStore.isLoading

const isModerator = computed(() => authStore.isModerator)

const showPartyModal = ref(false)
const partyId = ref('')

const startSoloDungeon = async () => {
  const result = await gameStore.startDungeon(false)
  if (result.success) {
    router.push('/dungeon')
  }
}

const createParty = async () => {
  const result = await gameStore.createParty()
  if (result.success) {
    showPartyModal.value = false
    // Show party ID to user
    alert(`Party created! Party ID: ${result.party.id}`)
  }
}

const joinParty = async () => {
  if (!partyId.value) {
    alert('Please enter a Party ID')
    return
  }
  
  const result = await gameStore.joinParty(partyId.value)
  if (result.success) {
    showPartyModal.value = false
    alert('Successfully joined party!')
  } else {
    alert(result.error)
  }
}

onMounted(async () => {
  await gameStore.fetchPlayerStats()
})
</script>

<style scoped>
.lobby-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #ececec;
  min-height: calc(100vh - 70px);
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.lobby-header {
  text-align: center;
  margin-bottom: 3rem;
}

.lobby-header h1 {
  color: #000;
}

.lobby-header p {
  color: #666;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: #f5f5f5;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #000;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.stat-icon {
  font-size: 2rem;
}

.stat-info {
  flex: 1;
}

.stat-label {
  color: #666;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.stat-value {
  color: #000;
  font-size: 1.5rem;
  font-weight: 700;
}

/* Upside-down triangle: 3 cards top, 2 cards bottom (each bottom one centered under gap between two top boxes) */
.navigation-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  grid-template-rows: auto auto;
  gap: 2rem;
  max-width: 960px;
  margin: 0 auto;
}
.navigation-grid .nav-card:nth-child(1) { grid-column: 1 / 3; }
.navigation-grid .nav-card:nth-child(2) { grid-column: 3 / 5; }
.navigation-grid .nav-card:nth-child(3) { grid-column: 5 / 7; }
.navigation-grid .nav-card:nth-child(4) { grid-column: 2 / 4; grid-row: 2; }
.navigation-grid .nav-card:nth-child(5) { grid-column: 4 / 6; grid-row: 2; }
.navigation-grid .nav-card:nth-child(6) { grid-column: 1 / 7; grid-row: 3; }

.nav-card {
  background: #f5f5f5;
  padding: 2rem;
  text-align: center;
  border: 1px solid #000;
  transition: transform 0.2s ease;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.nav-card:hover {
  transform: translateY(-2px);
  background: #e4e4e4;
}

.nav-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.nav-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #000;
}

.nav-description {
  color: #666;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.dungeon-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #f5f5f5;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  border: 1px solid #000;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #000;
}

.modal-close {
  background: none;
  border: none;
  color: #666;
  font-size: 1.5rem;
  cursor: pointer;
}

.modal-close:hover {
  color: #000;
}

.party-options {
  text-align: center;
}

.join-party-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #000;
}

.join-party-section h4 {
  color: #000;
}

@media (max-width: 768px) {
  .lobby-container {
    padding: 1rem;
  }
  
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .navigation-grid {
    grid-template-columns: 1fr;
  }
  .navigation-grid .nav-card:nth-child(n) {
    grid-column: 1;
    grid-row: auto;
  }
}
</style>

