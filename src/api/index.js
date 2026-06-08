import axios from 'axios'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器添加token
request.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
}, error => {
  return Promise.reject(error)
})

// 响应拦截器处理401
request.interceptors.response.use(response => {
  return response.data
}, error => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
  }
  return Promise.reject(error)
})

export const login = (username, password) => {
  return request.post('/login', { username, password })
}

export const getStudentInfo = () => {
  return request.get('/student/info')
}

export const getTeacherInfo = () => {
  return request.get('/teacher/info')
}

export const getAdminInfo = () => {
  return request.get('/admin/info')
}

export default request