import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { ref, get, set, serverTimestamp } from 'firebase/database'
import { auth, database } from '../../backend/firebase'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check if user has completed role selection
  const checkUserRole = async (user) => {
    if (!user) return null
    
    try {
      const userRef = ref(database, `users/${user.uid}`)
      const snapshot = await get(userRef)
      
      if (snapshot.exists()) {
        const userData = snapshot.val()
        return userData.role || null
      }
      return null
    } catch (error) {
      console.error('Error checking user role:', error)
      return null
    }
  }

  // Save user data to realtime database
  const saveUserToDatabase = async (user, role, additionalData = {}) => {
    try {
      const userRef = ref(database, `users/${user.uid}`)
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || additionalData.name || '',
        role: role,
        photoURL: user.photoURL || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true,
        provider: user.providerData[0]?.providerId || 'email',
        ...additionalData
      }

      await set(userRef, userData)
      console.log('User saved to Realtime Database:', userData)
      return userData
    } catch (error) {
      console.error('Error saving user to database:', error)
      throw error
    }
  }

  // Handle role selection
  const handleRoleSelection = async (role) => {
    if (!currentUser) return
    
    try {
      await saveUserToDatabase(currentUser, role)
      setUserRole(role)
      setIsAuthenticated(true)
      return true
    } catch (error) {
      console.error('Error setting user role:', error)
      throw error
    }
  }

  // Logout function
  const logout = async () => {
    try {
      await signOut(auth)
      setCurrentUser(null)
      setUserRole(null)
      setIsAuthenticated(false)
    } catch (error) {
      console.error('Error signing out:', error)
      throw error
    }
  }

  // Update user profile
  const updateUserProfile = async (updates) => {
    if (!currentUser) return
    
    try {
      const userRef = ref(database, `users/${currentUser.uid}`)
      const updatedData = {
        ...updates,
        updatedAt: serverTimestamp()
      }
      
      await set(userRef, updatedData)
      console.log('User profile updated:', updatedData)
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw error
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true)
      
      if (user) {
        setCurrentUser(user)
        
        // Check if user has completed role selection
        const role = await checkUserRole(user)
        
        if (role) {
          setUserRole(role)
          setIsAuthenticated(true)
        } else {
          setUserRole(null)
          setIsAuthenticated(false)
        }
      } else {
        setCurrentUser(null)
        setUserRole(null)
        setIsAuthenticated(false)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    userRole,
    loading,
    isAuthenticated,
    handleRoleSelection,
    saveUserToDatabase,
    logout,
    updateUserProfile,
    checkUserRole
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}