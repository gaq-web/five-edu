import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('user')) || null
  }),
  actions: {
    setUser(data) {
      this.token = data.token
      this.userInfo = {
        username: data.username,
        role: data.role,
        name: data.name
      }
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(this.userInfo))
    },
    logout() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})