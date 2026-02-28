<template>
  <div class="container">
    <div class="profile-header">
      <h1 class="text-3xl font-bold mb-6">Player Profile</h1>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Player Stats -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Player Statistics</h2>
        </div>
        
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-label">Username</div>
            <div class="stat-value">{{ user?.username }}</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">Player ID</div>
            <div class="stat-value">{{ user?.id }}</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">Level</div>
            <div class="stat-value">{{ playerStats.level }}</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">Experience</div>
            <div class="stat-value">{{ playerStats.exp }} XP</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">Coins</div>
            <div class="stat-value">{{ playerStats.coins }} 🪙</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">Deepest Level</div>
            <div class="stat-value">{{ playerStats.deepestLevel }}</div>
          </div>
        </div>
      </div>
      
      <!-- Health Bar -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Current Status</h2>
        </div>
        
        <div class="health-section">
          <div class="health-bar-container">
            <div class="health-bar">
              <div 
                class="health-fill" 
                :style="{ width: `${(playerStats.health / playerStats.maxHealth) * 100}%` }"
              ></div>
            </div>
            <div class="health-text">
              {{ playerStats.health }} / {{ playerStats.maxHealth }} HP
            </div>
          </div>
          
          <div class="exp-bar-container">
            <div class="exp-bar">
              <div 
                class="exp-fill" 
                :style="{ width: `${(playerStats.exp % 100) / 100 * 100}%` }"
              ></div>
            </div>
            <div class="exp-text">
              {{ playerStats.exp % 100 }} / 100 XP to next level
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Edit Profile Form -->
    <div class="card mt-8">
      <div class="card-header">
        <h2 class="card-title">Edit Profile</h2>
      </div>
      
      <form @submit.prevent="handleUpdateProfile" class="profile-form">
        <div class="form-group">
          <label for="username" class="form-label">Username</label>
          <input
            id="username"
            v-model="editForm.username"
            type="text"
            class="form-input"
            :placeholder="user?.username"
          />
        </div>
        
        <div class="form-group">
          <label for="email" class="form-label">Email</label>
          <input
            id="email"
            v-model="editForm.email"
            type="email"
            class="form-input"
            :placeholder="user?.email"
          />
        </div>
        
        <div v-if="updateError" class="error-message">
          {{ updateError }}
        </div>
        
        <div v-if="updateSuccess" class="success-message">
          Profile updated successfully!
        </div>
        
        <button 
          type="submit" 
          class="btn btn-primary"
          :disabled="isUpdating"
        >
          {{ isUpdating ? 'Updating...' : 'Update Profile' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useGameStore } from '../stores/game'

const authStore = useAuthStore()
const gameStore = useGameStore()

const user = authStore.user
const playerStats = gameStore.playerStats

const editForm = reactive({
  username: '',
  email: ''
})

const updateError = ref('')
const updateSuccess = ref(false)
const isUpdating = ref(false)

const handleUpdateProfile = async () => {
  updateError.value = ''
  updateSuccess.value = false
  isUpdating.value = true
  
  const result = await authStore.updateProfile(editForm)
  
  if (result.success) {
    updateSuccess.value = true
    editForm.username = ''
    editForm.email = ''
  } else {
    updateError.value = result.error
  }
  
  isUpdating.value = false
}

onMounted(async () => {
  await gameStore.fetchPlayerStats()
})
</script>

<style scoped>
.profile-header h1 {
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  color: #000;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.stat-item {
  background: #f5f5f5;
  padding: 1rem;
  border: 1px solid #000;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: #000;
}

.health-section {
  space-y: 1.5rem;
}

.health-bar-container,
.exp-bar-container {
  margin-bottom: 1.5rem;
}

.health-bar,
.exp-bar {
  width: 100%;
  height: 20px;
  background: #e0e0e0;
  overflow: hidden;
  border: 1px solid #000;
}

.health-fill {
  height: 100%;
  background: linear-gradient(90deg, #e74c3c, #c0392b);
  transition: width 0.3s ease;
}

.exp-fill {
  height: 100%;
  background: linear-gradient(90deg, #f39c12, #e67e22);
  transition: width 0.3s ease;
}

.health-text,
.exp-text {
  text-align: center;
  margin-top: 0.5rem;
  font-weight: 600;
  color: #000;
}

.profile-form {
  max-width: 500px;
}

.error-message {
  background: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  border: 1px solid rgba(231, 76, 60, 0.3);
}

.success-message {
  background: rgba(39, 174, 96, 0.2);
  color: #27ae60;
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  border: 1px solid rgba(39, 174, 96, 0.3);
}
</style>

