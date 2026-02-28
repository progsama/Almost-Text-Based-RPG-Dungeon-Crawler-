<template>
  <div class="container">
    <h1>Moderator Panel</h1>
    
    <div class="main-frame">
      <div class="content-frame">
        <div class="moderator-header">
          ╔═══════════════════════════════╗<br>
          ║        MODERATOR              ║<br>
          ╚═══════════════════════════════╝
        </div>

        <div class="player-list">
          <div 
            v-for="player in users" 
            :key="player.id"
            class="player-item"
            :data-coins="player.coins || 0"
            :data-exp="player.exp || 0"
            :data-created="player.createdAt || 'Unknown'"
          >
            <div class="player-info">
              <div class="player-name">{{ player.username }}</div>
            </div>
            <div class="action-buttons">
              <button class="action-btn view" @click="showPlayerDetails(player)">View</button>
              <button class="action-btn ban" @click="banPlayer(player)">Ban</button>
            </div>
          </div>
          <div v-if="users.length === 0" class="player-item">
            <div class="player-info">
              <div class="player-name">No users found</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Player Details Modal -->
    <div 
      v-if="selectedPlayer" 
      class="modal-overlay active" 
      @click="closeModal"
    >
      <div class="modal-content" @click.stop>
        <button class="modal-close" @click="closeModal">×</button>
        <div class="modal-header">
          ╔═══════════════════════════════╗<br>
          ║        PLAYER DETAILS          ║<br>
          ╚═══════════════════════════════╝
        </div>
        <div class="modal-details">
          <div class="modal-detail-row">
            <span class="modal-detail-label">Player Name:</span>
            <span class="modal-detail-value">{{ selectedPlayer.username }}</span>
          </div>
          <div class="modal-detail-row">
            <span class="modal-detail-label">Coins:</span>
            <span class="modal-detail-value">{{ selectedPlayer.coins || 0 }}</span>
          </div>
          <div class="modal-detail-row">
            <span class="modal-detail-label">Exp:</span>
            <span class="modal-detail-value">{{ selectedPlayer.exp || 0 }}</span>
          </div>
          <div class="modal-detail-row">
            <span class="modal-detail-label">Account Creation Date:</span>
            <span class="modal-detail-value">{{ formatDate(selectedPlayer.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()

const users = ref([])
const selectedPlayer = ref(null)

const showPlayerDetails = (player) => {
  selectedPlayer.value = player
}

const closeModal = () => {
  selectedPlayer.value = null
}

const banPlayer = (player) => {
  if (confirm('Are you sure you want to ban ' + player.username + '? This action cannot be undone easily.')) {
    // In a real app, this would make an API call
    alert(player.username + ' has been banned.')
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'Unknown'
  return new Date(dateString).toLocaleDateString()
}

const fetchUsers = async () => {
  try {
    // Mock data for now
    users.value = [
      { id: 1, username: 'Player1', coins: 1250, exp: 450, createdAt: '2024-01-15' },
      { id: 2, username: 'Player2', coins: 5800, exp: 1200, createdAt: '2024-02-03' },
      { id: 3, username: 'Player3', coins: 320, exp: 150, createdAt: '2024-03-10' },
      { id: 4, username: 'Player4', coins: 2100, exp: 680, createdAt: '2024-01-28' }
    ]
  } catch (error) {
    console.error('Failed to fetch users:', error)
  }
}

onMounted(async () => {
  await fetchUsers()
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
  background-color: #fff;
}

.content-frame {
  border: 2px solid #000;
  padding: 30px;
  background-color: #f9f9f9;
  min-height: 500px;
  position: relative;
}

.moderator-header {
  text-align: center;
  font-size: 20px;
  margin-bottom: 20px;
  border-bottom: 2px solid #000;
  padding-bottom: 10px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  white-space: pre-line;
}

.player-list {
  display: grid;
  gap: 15px;
}

.player-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border: 2px solid #000;
  background-color: #fff;
}

.player-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.player-name {
  color: #4a90e2;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
}

.player-details {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #666;
}

.detail-item {
  display: flex;
  gap: 5px;
}

.detail-label {
  font-weight: bold;
  color: #000;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 8px 20px;
  border: 2px solid #000;
  background-color: #fff;
  cursor: pointer;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 12px;
  min-width: 80px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background-color: #4a90e2;
  color: #fff;
}

.action-btn.ban {
  background-color: #dc3545;
  color: #fff;
}

.action-btn.ban:hover {
  background-color: #c82333;
}

.action-btn.view {
  background-color: #4a90e2;
  color: #fff;
}

.action-btn.view:hover {
  background-color: #3a7bc8;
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
  background-color: #fff;
  border: 3px solid #000;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  position: relative;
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
  background: none;
  border: 2px solid #000;
  padding: 5px 15px;
  cursor: pointer;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 14px;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background-color: #000;
  color: #fff;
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
  border: 2px solid #000;
  background-color: #f9f9f9;
}

.modal-detail-label {
  font-weight: bold;
  color: #4a90e2;
}

.modal-detail-value {
  color: #000;
}
</style>
