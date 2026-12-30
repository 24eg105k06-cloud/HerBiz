import axios from 'axios'

const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '') || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const tokenStorage = {
  getAccess: () => localStorage.getItem('herbiz_access'),
  getRefresh: () => localStorage.getItem('herbiz_refresh'),
  setTokens: (tokens) => {
    if (tokens?.access) localStorage.setItem('herbiz_access', tokens.access)
    if (tokens?.refresh) localStorage.setItem('herbiz_refresh', tokens.refresh)
  },
  clear: () => {
    localStorage.removeItem('herbiz_access')
    localStorage.removeItem('herbiz_refresh')
  },
}

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false
let refreshQueue = []

const processQueue = (error, token = null) => {
  refreshQueue.forEach((p) => {
    if (error) p.reject(error)
    else p.resolve(token)
  })
  refreshQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      tokenStorage.getRefresh() &&
      !originalRequest.url?.includes('/auth/login/') &&
      !originalRequest.url?.includes('/auth/token/refresh/')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true
      try {
        const res = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: tokenStorage.getRefresh(),
        })
        const newAccess = res.data.access
        tokenStorage.setTokens({ access: newAccess, refresh: res.data.refresh })
        processQueue(null, newAccess)
        originalRequest.headers.Authorization = `Bearer ${newAccess}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        tokenStorage.clear()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (!data) return error?.message || fallback
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  if (data.non_field_errors?.length) return data.non_field_errors[0]
  const firstKey = Object.keys(data)[0]
  if (firstKey) {
    const val = data[firstKey]
    if (Array.isArray(val) && val.length) return `${firstKey.replace(/_/g, ' ')}: ${val[0]}`
    if (typeof val === 'string') return `${firstKey.replace(/_/g, ' ')}: ${val}`
  }
  return fallback
}

export function resolveMediaUrl(url) {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url
  // In production when VITE_API_BASE_URL is absolute, prefix origin
  if (API_BASE_URL.startsWith('http')) {
    try {
      const origin = new URL(API_BASE_URL).origin
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
    } catch {
      return url
    }
  }
  return url
}

export default api
