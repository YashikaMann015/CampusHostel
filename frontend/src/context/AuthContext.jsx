import { createContext, useEffect, useState } from 'react'
import {
    getCurrentUser,
    loginUser,
    logoutUser,
} from '../services/authService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const savedUser = getCurrentUser()
        setUser(savedUser)
        setLoading(false)
    }, [])

    async function login(email, password) {
        const loggedInUser = await loginUser(email, password)
        setUser(loggedInUser)
        return loggedInUser
    }

    function logout() {
        logoutUser()
        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{ user, loading, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    )
}
