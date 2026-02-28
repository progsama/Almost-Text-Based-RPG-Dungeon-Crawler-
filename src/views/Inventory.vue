<template>
  <div class="inventory-container">
    <div v-if="isLoading" class="loading-message">
      Loading inventory...
    </div>
    
    <div v-else-if="hasItems" class="inventory-layout">
      <!-- Left Column: Weapons and Armor -->
      <div class="equipped-section">
        <h3 class="section-title">Weapons & Armor</h3>
        
        <!-- Weapons -->
        <div 
          v-for="weapon in weapons" 
          :key="weapon.id"
          class="equipped-item"
        >
          <div class="item-icon sword-icon">🗡️</div>
          <div class="item-info">
            <div class="item-name">{{ weapon.name }}</div>
            <div class="item-level" v-if="weapon.upgradeLevel > 0">Level {{ weapon.upgradeLevel }}</div>
          </div>
          <button 
            @click="toggleEquipWeapon(weapon)"
            class="equip-btn"
            :class="{ 'equipped': weapon.equipped }"
          >
            {{ weapon.equipped ? 'equipped' : 'equip' }}
          </button>
        </div>
        
        <!-- Armor -->
        <div 
          v-for="armor in armors" 
          :key="armor.id"
          class="equipped-item"
        >
          <div class="item-icon shield-icon">🛡️</div>
          <div class="item-info">
            <div class="item-name">{{ armor.name }}</div>
            <div class="item-level" v-if="armor.upgradeLevel > 0">Level {{ armor.upgradeLevel }}</div>
          </div>
          <button 
            @click="toggleEquipArmor(armor)"
            class="equip-btn"
            :class="{ 'equipped': armor.equipped }"
          >
            {{ armor.equipped ? 'equipped' : 'equip' }}
          </button>
        </div>
      </div>
      
      <!-- Right Column: Support Items -->
      <div class="consumables-section">
        <h3 class="section-title">Support Items</h3>
        <div 
          v-for="item in supportItems" 
          :key="item.id"
          class="consumable-item"
        >
          <div class="item-icon vial-icon">🧪</div>
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-description" v-if="item.description">{{ item.description }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Empty State -->
    <div v-else class="empty-inventory">
      <div class="empty-message">
        <h2>Your inventory is empty</h2>
        <p>Visit the shop to purchase items!</p>
        <router-link to="/shop" class="shop-link">Go to Shop</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()
const isLoading = ref(false)

// Filter inventory items by type with safety checks
const weapons = computed(() => {
  const inv = gameStore.inventory
  if (!inv || !Array.isArray(inv)) {
    return []
  }
  return inv.filter(item => item && item.type === 'weapon')
})

const armors = computed(() => {
  const inv = gameStore.inventory
  if (!inv || !Array.isArray(inv)) {
    return []
  }
  return inv.filter(item => item && item.type === 'armor')
})

const supportItems = computed(() => {
  const inv = gameStore.inventory
  if (!inv || !Array.isArray(inv)) {
    return []
  }
  return inv.filter(item => item && item.type === 'support')
})

const hasItems = computed(() => {
  const inv = gameStore.inventory
  return inv && Array.isArray(inv) && inv.length > 0
})

// Backend returns snake_case (gear_id); use that for equip/unequip so the correct gear row is updated
const getGearId = (item) => item.gear_id ?? item.gearId ?? item.id

const toggleEquipWeapon = async (weapon) => {
  const gearId = getGearId(weapon)
  // If already equipped, unequip it
  if (weapon.equipped) {
    const result = await gameStore.unequipItem(gearId)
    if (result.success) {
      // Refresh inventory to update equipped status
      await gameStore.fetchInventory()
    } else {
      alert(`Failed to unequip: ${result.error || 'Unknown error'}`)
    }
  } else {
    // Unequip other weapons first (backend handles this, but we can do it for UI responsiveness)
    const otherEquipped = weapons.value.find(w => w.equipped && w.id !== weapon.id)
    if (otherEquipped) {
      await gameStore.unequipItem(getGearId(otherEquipped))
    }
    
    // Equip the new weapon
    const result = await gameStore.equipItem(gearId)
    if (result.success) {
      // Refresh inventory to update equipped status
      await gameStore.fetchInventory()
    } else {
      alert(`Failed to equip: ${result.error || 'Unknown error'}`)
    }
  }
}

const toggleEquipArmor = async (armor) => {
  const gearId = getGearId(armor)
  // If already equipped, unequip it
  if (armor.equipped) {
    const result = await gameStore.unequipItem(gearId)
    if (result.success) {
      // Refresh inventory to update equipped status
      await gameStore.fetchInventory()
    } else {
      alert(`Failed to unequip: ${result.error || 'Unknown error'}`)
    }
  } else {
    // Unequip other armor first
    const otherEquipped = armors.value.find(a => a.equipped && a.id !== armor.id)
    if (otherEquipped) {
      await gameStore.unequipItem(getGearId(otherEquipped))
    }
    
    // Equip the new armor
    const result = await gameStore.equipItem(gearId)
    if (result.success) {
      // Refresh inventory to update equipped status
      await gameStore.fetchInventory()
    } else {
      alert(`Failed to equip: ${result.error || 'Unknown error'}`)
    }
  }
}

onMounted(async () => {
  isLoading.value = true
  try {
    await gameStore.fetchInventory()
    await gameStore.fetchPlayerStats()
  } catch (error) {
    console.error('Error loading inventory:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.inventory-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #ececec;
  min-height: calc(100vh - 70px);
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.loading-message {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.2rem;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #000;
  border-bottom: 2px solid #000;
  padding-bottom: 0.5rem;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-name {
  font-weight: 600;
  color: #000;
  font-size: 1rem;
}

.item-level {
  font-size: 0.875rem;
  color: #666;
}

.item-description {
  font-size: 0.875rem;
  color: #666;
  font-style: italic;
}

.empty-inventory {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.empty-message {
  text-align: center;
  padding: 3rem;
  background-color: #f5f5f5;
  border: 2px solid #000;
  max-width: 500px;
}

.empty-message h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #000;
}

.empty-message p {
  font-size: 1rem;
  color: #666;
  margin-bottom: 2rem;
}

.shop-link {
  display: inline-block;
  padding: 0.75rem 2rem;
  background-color: #e4e4e4;
  color: #000;
  border: 1px solid #000;
  text-decoration: none;
  font-weight: 600;
  transition: background-color 0.2s ease;
}

.shop-link:hover {
  background-color: #d4d4d4;
}

.inventory-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: start;
}

/* Left Column: Swords and Shields */
.equipped-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.equipped-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
}

.item-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.equip-btn {
  background-color: #e4e4e4;
  color: #000;
  border: 1px solid #000;
  padding: 0.5rem 1.5rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  transition: all 0.2s ease;
  text-transform: lowercase;
}

.equip-btn:hover {
  background-color: #d4d4d4;
}

.equip-btn.equipped {
  background-color: #ccc;
  color: #666;
}

/* Right Column: Consumables */
.consumables-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.consumable-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
}

.vial-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-quantity {
  color: #000;
  font-size: 1rem;
  font-weight: 500;
  min-width: 60px;
}

.empty-slot {
  width: 30px;
  height: 30px;
  border: 1px solid #999;
  background-color: transparent;
  margin-left: auto;
}

@media (max-width: 1024px) {
  .inventory-layout {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .inventory-container {
    padding: 1rem;
  }
}
</style>
