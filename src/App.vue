<template>
  <div id="app">
    <nav v-if="showNavbar" class="navbar">
      <div class="nav-brand">
        <pre class="nav-banner">+-- L01 RPG // TERMINAL --+</pre>
      </div>
      <div class="nav-links">
        <router-link to="/lobby" class="nav-link">[ LOBBY ]</router-link>
        <router-link to="/leaderboard" class="nav-link">[ BOARD ]</router-link>
        <router-link to="/shop" class="nav-link">[ SHOP ]</router-link>
        <router-link to="/inventory" class="nav-link">[ INVENTORY ]</router-link>
        <router-link to="/profile" class="nav-link">[ PROFILE ]</router-link>
        <button @click="logout" class="nav-link nav-link--button">[ LOGOUT ]</button>
      </div>
    </nav>

    <main :class="['main-content', { 'no-navbar': route.path === '/dungeon' }]">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)

// Only show navbar if authenticated AND not on login/register/dungeon pages
const showNavbar = computed(() => {
  const isAuthPage = route.path === '/login' || route.path === '/register'
  const isDungeonPage = route.path === '/dungeon'
  return isAuthenticated.value && !isAuthPage && !isDungeonPage
})

const logout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background-color: #f5f5f5;
  border-bottom: 1px solid #000;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.nav-brand {
  display: flex;
  align-items: center;
}

.nav-banner {
  margin: 0;
  color: #000;
  font-size: 0.85rem;
  letter-spacing: 0.15em;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.nav-links {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.45rem 0.9rem;
  border: 1px solid #000;
  color: #000;
  text-decoration: none;
  font-size: 0.85rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  background-color: #e4e4e4;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  transition: background-color 0.2s ease;
}

.nav-link:hover {
  background-color: #d4d4d4;
}

.router-link-active {
  background-color: #f5f5f5;
  border-color: #000;
}

.nav-link--button {
  background: none;
  font-family: inherit;
  cursor: pointer;
}

.main-content {
  min-height: calc(100vh - 70px);
  padding: 2rem 0;
}

/* When navbar is hidden (dungeon view), remove padding and use full height */
.main-content.no-navbar {
  padding: 0;
  min-height: 100vh;
}

@media (max-width: 900px) {
  .navbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .nav-links {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>

