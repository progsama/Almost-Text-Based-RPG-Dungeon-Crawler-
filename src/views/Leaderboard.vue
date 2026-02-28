<template>
  <div class="container">
    <div class="main-frame">
      <div class="leaderboard-container">
        <div class="leaderboard-header">
          ╔═══════════════════════════════╗<br>
          ║        LEADERBOARD            ║<br>
          ╚═══════════════════════════════╝
        </div>
        
        <div class="leaderboard-table" :style="{ opacity: isLoading ? 0.3 : 1 }">
          <div 
            v-for="(player, index) in leaderboard" 
            :key="player.id"
            class="leaderboard-row"
          >
            <span class="rank">#{{ index + 1 }}</span>
            <span class="player-name">{{ player.username }}</span>
            <span class="score">{{ (player.exp || 0).toLocaleString() }}</span>
          </div>
          <div v-if="leaderboard.length === 0" class="leaderboard-row">
            <span class="rank">-</span>
            <span class="player-name">No players yet</span>
            <span class="score">-</span>
          </div>
        </div>
        
        <div class="footer">
          <p>═══════════════════════════════</p>
          <button @click="refreshLeaderboard" :disabled="isLoading">↻ REFRESH</button>
          <button @click="returnToGame">◄ BACK TO GAME</button>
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

const leaderboard = gameStore.leaderboard
const isLoading = gameStore.isLoading

const refreshLeaderboard = async () => {
  await gameStore.fetchLeaderboard()
}

const returnToGame = () => {
  router.push('/lobby')
}

onMounted(async () => {
  await gameStore.fetchLeaderboard()
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.main-frame {
  border: 3px solid #000;
  padding: 20px;
  background-color: #f5f5f5;
}

.leaderboard-container {
  border: 2px solid #000;
  padding: 30px;
  background-color: #f5f5f5;
  min-height: 500px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.leaderboard-header {
  text-align: center;
  font-size: 24px;
  margin-bottom: 20px;
  border-bottom: 2px solid #000;
  padding-bottom: 10px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  white-space: pre-line;
}

.leaderboard-table {
  width: 100%;
  transition: opacity 0.3s ease;
}

.leaderboard-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed #000;
}

.leaderboard-row:hover {
  background-color: #ececec;
}

.rank {
  width: 50px;
  font-weight: bold;
}

.player-name {
  flex: 1;
  padding: 0 10px;
}

.score {
  width: 100px;
  text-align: right;
  font-weight: bold;
}

.footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 10px;
  border-top: 2px solid #000;
  font-size: 14px;
}

.footer p {
  margin-bottom: 10px;
}

button {
  background-color: #e4e4e4;
  color: #000;
  border: 1px solid #000;
  padding: 10px 20px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 16px;
  cursor: pointer;
  margin: 5px;
  transition: all 0.2s ease;
}

button:hover:not(:disabled) {
  background-color: #d4d4d4;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
