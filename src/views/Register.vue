<template>
  <div class="register-container">
    <div class="register-content">
      <p class="subtitle">Create your account and begin your quest</p>
      
      <form @submit.prevent="handleRegister" class="register-form">
        <input
          id="username"
          v-model="form.username"
          type="text"
          class="form-input"
          placeholder="Choose a username"
          required
          autocomplete="username"
        />
        
        <input
          id="email"
          v-model="form.email"
          type="email"
          class="form-input"
          placeholder="Enter your email"
          required
          autocomplete="email"
        />
        
        <input
          id="password"
          v-model="form.password"
          type="password"
          class="form-input"
          placeholder="Create a password"
          required
          minlength="6"
          autocomplete="new-password"
        />
        
        <input
          id="confirmPassword"
          v-model="form.confirmPassword"
          type="password"
          class="form-input"
          placeholder="Confirm your password"
          required
          autocomplete="new-password"
        />
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
        
        <button 
          type="submit" 
          class="signin-btn"
          :disabled="isLoading"
        >
          {{ isLoading ? 'Creating Account...' : 'CREATE ACCOUNT' }}
        </button>
      </form>
      
      <div class="register-footer">
        <p>Already have an account? 
          <router-link to="/login" class="link">Sign in here</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const error = ref('')
const isLoading = ref(false)

const handleRegister = async () => {
  error.value = ''
  
  // Validation
  if (form.password !== form.confirmPassword) {
    error.value = 'Passwords do not match'
    return
  }
  
  if (form.password.length < 6) {
    error.value = 'Password must be at least 6 characters long'
    return
  }
  
  isLoading.value = true
  
  const result = await authStore.register(form.username, form.email, form.password)
  
  if (result.success) {
    router.push('/lobby')
  } else {
    error.value = result.error
  }
  
  isLoading.value = false
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background-color: #ececec;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.register-content {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.subtitle {
  color: #666;
  font-size: 14px;
  margin-bottom: 2rem;
  text-align: center;
}

.register-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #000;
  background-color: #f5f5f5;
  color: #000;
  font-size: 14px;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  transition: border-color 0.2s ease;
  box-sizing: border-box;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}

.form-input:focus {
  outline: none;
  border-color: #000;
  background-color: #fff;
}

.form-input::placeholder {
  color: #999;
}

.form-input[type="password"] {
  -webkit-text-security: disc;
  text-security: disc;
}

.error-message {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  padding: 0.75rem;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
  border: 1px solid rgba(231, 76, 60, 0.3);
}

.signin-btn {
  width: 100%;
  padding: 12px 20px;
  background-color: #e4e4e4;
  color: #000;
  border: 1px solid #000;
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.signin-btn:hover:not(:disabled) {
  background-color: #d4d4d4;
}

.signin-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.register-footer {
  text-align: center;
  font-size: 14px;
  color: #666;
}

.register-footer p {
  margin: 0;
}

.link {
  color: #000;
  text-decoration: underline;
  font-weight: 500;
}

.link:hover {
  color: #333;
}

@media (max-width: 480px) {
  .register-container {
    padding: 1rem;
  }
  
  .register-content {
    max-width: 100%;
  }
}
</style>
