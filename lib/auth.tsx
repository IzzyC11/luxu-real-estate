'use client'

import * as React from 'react'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase } from './supabase'

// Define the shape of the authentication context
interface AuthContextType {
  user: any | null
  session: any | null
  isLoading: boolean
  logout: () => Promise<void>
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  session: null, 
  isLoading: true,
  logout: async () => {}
})

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext)

// AuthProvider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null)
  const [session, setSession] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSession = async () => {
      setIsLoading(true)
      const { data: { session: currentSession }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Error fetching session:', error.message)
      } else {
        setSession(currentSession)
        setUser(currentSession?.user ?? null)
      }
      setIsLoading(false)
    }

    fetchSession()

    // Set up a listener for authentication state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      setIsLoading(false)
    })

    // Cleanup listener on component unmount
    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const logout = async () => {
    await signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Sign in with Google using Supabase OAuth
 */
export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: 'http://localhost:3000/auth/callback'
    }
  })

  if (error) {
    console.error('Error signing in with Google:', error.message)
    throw error
  }
}

/**
 * Sign in with GitHub using Supabase OAuth
 */
export async function signInWithGitHub() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: 'http://localhost:3000/auth/callback'
    }
  })

  if (error) {
    console.error('Error signing in with GitHub:', error.message)
    throw error
  }
}

/**
 * Sign up with email and password
 */
export async function signUpWithEmail(email: string, password: string, name?: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      }
    }
  })

  if (error) {
    console.error('Error signing up with email:', error.message)
    throw error
  }

  return data
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    console.error('Error signing in with email:', error.message)
    throw error
  }

  return data
}

/**
 * Sign out from Supabase
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    console.error('Error signing out:', error.message)
    throw error
  }
}

/**
 * Get the current user session
 */
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    console.error('Error getting session:', error.message)
    return null
  }
  
  return session
}
