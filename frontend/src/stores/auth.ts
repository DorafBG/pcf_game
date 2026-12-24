import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const savedUser = localStorage.getItem('user')
  const user = ref<any | null>(savedUser ? JSON.parse(savedUser) : null)

  const isAuthenticated = computed(() => !!token.value)

  async function fetchMe() {
    if (!token.value) return
    const meResponse = await api.get('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    console.log('Réponse /me =', meResponse.data)
    user.value = meResponse.data
    localStorage.setItem('user', JSON.stringify(meResponse.data))
  }

  async function login(credentials: { email: string; password: string }) {
    const response = await api.post('/api/v1/auth/login', credentials)
    const accessToken = response.data.accessToken

    token.value = accessToken
    localStorage.setItem('token', accessToken)

    // Récupère les infos de l'utilisateur connecté (username, etc.)
    await fetchMe()
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    fetchMe,
    logout
  }
})