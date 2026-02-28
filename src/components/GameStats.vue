<template>
  <div class="game-stats">
    <div class="stat-card">
      <div class="stat-icon">⚔️</div>
      <div class="stat-info">
        <div class="stat-label">Level</div>
        <div class="stat-value">{{ level }}</div>
      </div>
    </div>
    
    <div class="stat-card">
      <div class="stat-icon">💎</div>
      <div class="stat-info">
        <div class="stat-label">Coins</div>
        <div class="stat-value">{{ coins }}</div>
      </div>
    </div>
    
    <div class="stat-card">
      <div class="stat-icon">❤️</div>
      <div class="stat-info">
        <div class="stat-label">Health</div>
        <div class="stat-value">{{ health }}/{{ maxHealth }}</div>
      </div>
    </div>
    
    <div class="stat-card">
      <div class="stat-icon">🏆</div>
      <div class="stat-info">
        <div class="stat-label">Deepest Level</div>
        <div class="stat-value">{{ deepestLevel }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()

const level = computed(() => gameStore.playerStats.level)
const coins = computed(() => gameStore.playerStats.coins)
const health = computed(() => gameStore.playerStats.health)
const maxHealth = computed(() => gameStore.playerStats.maxHealth)
const deepestLevel = computed(() => gameStore.playerStats.deepestLevel)
</script>

<style scoped>
.game-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  font-size: 2rem;
}

.stat-info {
  flex: 1;
}

.stat-label {
  color: #bdc3c7;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.stat-value {
  color: #ecf0f1;
  font-size: 1.5rem;
  font-weight: 700;
}
</style>

