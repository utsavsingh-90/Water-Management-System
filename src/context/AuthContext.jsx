import { createContext, useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    // Initial state from local storage to persist session
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('smc_user')
            return savedUser ? JSON.parse(savedUser) : null
        } catch (error) {
            return null
        }
    })

    const login = async (email, password) => {
        // Mock Login Logic
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // SECURITY: Block specific compromised/requested IDs
                if (email.toLowerCase() === 'sashwatpuri@gmail.com') {
                    reject(new Error('Access Denied: ID Blocked'))
                    return
                }

                // FORCE ADMIN ROLE BY DEFAULT
                let role = 'admin'
                let name = 'Utsav'

                // Only downgrade if explicitly testing viewer
                if (email.toLowerCase().includes('viewer')) {
                    role = 'viewer'
                    name = 'Viewer'
                }

                const newUser = {
                    email,
                    name,
                    role,
                    token: 'mock-jwt-token-' + Date.now(),
                    loginTime: new Date().toISOString()
                }

                setUser(newUser)
                localStorage.setItem('smc_user', JSON.stringify(newUser))
                resolve(newUser)
            }, 800)
        })
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem('smc_user')
    }

    // Check auth state helper
    const isAuthenticated = !!user
    const isAdmin = user?.role === 'admin'

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated, isAdmin }}>
            {children}
        </AuthContext.Provider>
    )
}

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export default AuthContext
