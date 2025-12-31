import { useState, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { API_BASE_URL } from '@env'

interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiReturn<T> extends ApiState<T> {
  get: (url: string) => Promise<T>
  post: (url: string, body: any) => Promise<T>
  put: (url: string, body: any) => Promise<T>
  patch: (url: string, body: any) => Promise<T>
  del: (url: string) => Promise<T>
  getBlob: (url: string) => Promise<Blob>
}

export const useApi = <T>(): UseApiReturn<T> => {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const request = useCallback(
    async (url: string, options: RequestInit = {}) => {
      setState((prev) => ({ ...prev, loading: true, error: null }))

      try {
        const token = await AsyncStorage.getItem('authToken')
//console.log(`hi srr${API_BASE_URL}${url}`);
        const response = await fetch(`${API_BASE_URL}${url}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
          },
        })
//console.log(`hi srr2`,response);
        if (!response.ok) {
          let errorMessage = `HTTP error! status: ${response.status}`

          try {
            const errorData = await response.json()
            if (Array.isArray(errorData.errors)) {
              errorMessage = errorData.errors.join(', ')
            } else if (errorData.error) {
              errorMessage = errorData.error
            } else if (errorData.message) {
              errorMessage = errorData.message
            }
          } catch {}

          throw new Error(errorMessage)
        }

        let data: any = null
        const text = await response.text()

        if (text) {
          try {
            data = JSON.parse(text)
          } catch {
            data = text
          }
        }

        setState({ data, loading: false, error: null })
        return data as T
      } catch (err: any) {
        const message =
          err?.message ||
          (typeof err === 'string' ? err : 'An unknown error occurred')

        setState({ data: null, loading: false, error: message })
        throw new Error(message)
      }
    },
    []
  )

  const get = useCallback((url: string) => request(url, { method: 'GET' }), [request])

  const post = useCallback(
    (url: string, body: any) =>
      request(url, { method: 'POST', body: JSON.stringify(body) }),
    [request]
  )

  const put = useCallback(
    (url: string, body: any) =>
      request(url, { method: 'PUT', body: JSON.stringify(body) }),
    [request]
  )

  const patch = useCallback(
    (url: string, body: any) =>
      request(url, { method: 'PATCH', body: JSON.stringify(body) }),
    [request]
  )

  const del = useCallback(
    (url: string) => request(url, { method: 'DELETE' }),
    [request]
  )

  const getBlob = async (url: string) => {
    const token = await AsyncStorage.getItem('authToken')
    const tenantStr = await AsyncStorage.getItem('currentTenant')

    let tenant: string | null = null

    try {
      if (tenantStr) {
        const parsed = JSON.parse(tenantStr)
        tenant = parsed.subdomain || parsed.id || null
      }
    } catch (e) {
      console.log('Tenant parse error', e)
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(tenant ? { 'X-Tenant-Subdomain': tenant } : {}),
      },
    })

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`
      try {
        const err = await response.json()
        errorMessage = err?.message || err?.error || errorMessage
      } catch {}
      throw new Error(errorMessage)
    }

    return await response.blob()
  }

  return {
    ...state,
    get,
    post,
    put,
    patch,
    del,
    getBlob,
  }
}
