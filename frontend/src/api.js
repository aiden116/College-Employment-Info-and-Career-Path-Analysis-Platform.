import axios from 'axios'
import { handleMock } from './mock/handler'

const DEMO_KEY = 'employment-demo-mode'
const TOKEN_KEY = 'employment-token'

const api = axios.create({ baseURL: '/api', timeout: 8000 })

export function isDemoMode() {
  return localStorage.getItem(DEMO_KEY) === '1'
}

export function enableDemoMode() {
  localStorage.setItem(DEMO_KEY, '1')
}

export function disableDemoMode() {
  localStorage.removeItem(DEMO_KEY)
}

function rejectUnauthorized() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem('employment-user')
  if (window.location.pathname !== '/login') {
    window.location.assign('/login')
  }
}

api.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`

  if (isDemoMode()) {
    config.adapter = async mockConfig => {
      try {
        const data = await Promise.resolve(handleMock(mockConfig))
        return {
          data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: mockConfig,
          request: { mock: true }
        }
      } catch (error) {
        const response = {
          data: { message: error.message || '演示数据处理失败' },
          status: error.status || 500,
          statusText: 'ERROR',
          headers: {},
          config: mockConfig,
          request: { mock: true }
        }
        const axiosError = new Error(error.message)
        axiosError.response = response
        axiosError.config = mockConfig
        throw axiosError
      }
    }
  }

  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      rejectUnauthorized()
      return Promise.reject(error)
    }

    const config = error.config
    const isNetworkError = !error.response
    if (isNetworkError && config && !config.__demoRetried) {
      config.__demoRetried = true
      enableDemoMode()
      return api(config)
    }

    return Promise.reject(error)
  }
)

export default api
