import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    host: '0.0.0.0', // Allow connections from Docker network
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})

