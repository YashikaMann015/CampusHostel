import { apiRequest } from './api'

export async function loginUser(email, password) {
    const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            email,
            password,
        }),
    })

    if (!data.token || !data.user) {
        throw new Error('Invalid login response from server')
    }

    localStorage.setItem('campushostel_token', data.token)
    localStorage.setItem(
        'campushostel_user',
        JSON.stringify(data.user)
    )

    return data.user
}

export function logoutUser() {
    localStorage.removeItem('campushostel_token')
    localStorage.removeItem('campushostel_user')
}

export function getCurrentUser() {
    const user = localStorage.getItem('campushostel_user')

    return user ? JSON.parse(user) : null
}

export async function registerUser(name, email, password) {
  const data = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  })

  if (!data.user) {
    throw new Error(data.message || 'Registration failed')
  }

  return data
}