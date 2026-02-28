<template>
  <div class="inventory-card">
    <div class="card-top">
      <div class="item-icon">{{ icon }}</div>
      <div class="item-meta">
        <h3 class="item-name">{{ item.name }}</h3>
        <p v-if="item.description" class="item-description">{{ item.description }}</p>
      </div>
    </div>

    <div class="item-details">
      <div class="stat-line" v-for="stat in stats" :key="stat.label">
        <span class="stat-label">{{ stat.label }}</span>
        <span class="stat-value">{{ stat.value }}</span>
      </div>

      <div class="stat-line">
        <span class="stat-label">LEVEL</span>
        <span class="stat-value">{{ item.level || 1 }}</span>
      </div>

      <div class="stat-line" v-if="item.equipped">
        <span class="stat-label">STATUS</span>
        <span class="stat-value">EQUIPPED</span>
      </div>
    </div>

    <div class="card-actions">
      <button
        class="btn-action"
        :disabled="!canUpgrade"
        @click="emit('upgrade', item)"
      >
        upgrade ({{ upgradeCost }} ¢)
      </button>

      <button
        class="btn-action"
        :class="{ active: item.equipped }"
        @click="emit('equip', item)"
      >
        {{ item.equipped ? 'unequip' : 'equip' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  coins: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['upgrade', 'equip'])

const icon = computed(() => {
  const map = {
    weapon: '[WPN]',
    armor: '[ARM]',
    helmet: '[ARM]',
    shield: '[ARM]',
    potion: '[SUP]',
    consumable: '[SUP]',
    support: '[SUP]',
    utility: '[SUP]',
    accessory: '[ACC]'
  }
  return map[props.item.type] || '[ITEM]'
})

const stats = computed(() => {
  const list = []

  if (props.item.attack) list.push({ label: 'ATK', value: `+${props.item.attack}` })
  if (props.item.damage && !props.item.attack) list.push({ label: 'DMG', value: `+${props.item.damage}` })
  if (props.item.defense) list.push({ label: 'DEF', value: `+${props.item.defense}` })
  if (props.item.health) list.push({ label: 'HP', value: `+${props.item.health}` })
  if (props.item.healing) list.push({ label: 'HEAL', value: `+${props.item.healing}` })
  if (props.item.capacity) list.push({ label: 'CAP', value: props.item.capacity })

  return list
})

const upgradeCost = computed(() => {
  const level = props.item.level || 1
  return level * 100
})

const canUpgrade = computed(() => props.coins >= upgradeCost.value)
</script>

<style scoped>
.inventory-card {
  background-color: #101010;
  border: 1px solid var(--border-color);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: inset 0 0 0 1px #000;
}

.card-top {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.item-icon {
  font-size: 0.9rem;
  letter-spacing: 0.16em;
  color: var(--text-secondary);
  min-width: 70px;
  text-align: center;
}

.item-meta {
  flex: 1;
}

.item-name {
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin-bottom: 0.35rem;
}

.item-description {
  color: var(--text-muted);
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.item-details {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.stat-line {
  display: flex;
  justify-content: space-between;
  letter-spacing: 0.08em;
}

.stat-label {
  color: var(--text-muted);
  text-transform: uppercase;
}

.stat-value {
  color: var(--accent-soft);
  font-weight: 600;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-action {
  flex: 1;
  min-width: 130px;
  background-color: #151515;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 0.6rem 1rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.btn-action:hover:not(:disabled) {
  background-color: #1c1c1c;
  border-color: var(--border-strong);
}

.btn-action:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-action.active {
  border-color: var(--border-strong);
}

@media (max-width: 480px) {
  .card-actions {
    flex-direction: column;
  }
}
</style>

