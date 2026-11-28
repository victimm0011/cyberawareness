import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  r => r,
  async err => {
    const config = err.config
    if (!config) return Promise.reject(err)

    const isNetworkError = !err.response && (
      err.code === 'ECONNREFUSED' ||
      err.code === 'ECONNRESET'   ||
      err.code === 'ERR_NETWORK'  ||
      err.message === 'Network Error'
    )

    const method = (config.method || '').toLowerCase()
    const isRetryable = method === 'get' || method === 'head'

    config._retryCount = config._retryCount || 0

    if (isNetworkError && isRetryable && config._retryCount < 2) {
      config._retryCount++
      await new Promise(res => setTimeout(res, 600 * config._retryCount))
      return api(config)
    }

    if (err.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      sessionStorage.removeItem('admin_token')
      sessionStorage.removeItem('admin_data')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
