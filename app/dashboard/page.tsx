'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { Card } from '@/components/Card'
import { PropertyCard } from '@/components/PropertyCard'
import { supabase } from '@/lib/supabase'
import { EditProfileModal } from '@/components/EditProfileModal'
import { NotificationsModal } from '@/components/NotificationsModal'
import { PrivacySecurityModal } from '@/components/PrivacySecurityModal'

interface Profile {
  id: string
  name: string | null
  avatar_url: string | null
  phone: string | null
  preferences: any | null
}

export default function Dashboard() {
  const { user, isLoading: isAuthLoading, logout } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isProfileLoading, setIsProfileLoading] = useState(true)
  const [favorites, setFavorites] = useState<any[]>([])
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(true)
  const router = useRouter()

  // Modal states
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false)

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, isAuthLoading, router])

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) {
          console.error('Error fetching profile:', error)
        } else {
          setProfile(data)
        }
      } catch (e) {
        console.error('Exception fetching profile:', e)
      } finally {
        setIsProfileLoading(false)
      }
    }

    if (user) {
      fetchProfile()
    }
  }, [user])

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) return
      setIsFavoritesLoading(true)
      try {
        const { data: favData, error: favError } = await supabase
          .from('favorites')
          .select('property_id')
          .eq('user_id', user.id)

        if (favError || !favData || favData.length === 0) {
          setFavorites([])
          return
        }

        const propertyIds = favData.map((f) => f.property_id)

        const { data: properties, error: propError } = await supabase
          .from('properties')
          .select('*')
          .in('id', propertyIds)

        if (propError) {
          console.error('Error fetching favorite properties:', propError)
        } else {
          setFavorites(properties || [])
        }
      } catch (e) {
        console.error('Exception fetching favorites:', e)
      } finally {
        setIsFavoritesLoading(false)
      }
    }

    if (user) {
      fetchFavorites()
    }
  }, [user])

  if (isAuthLoading || (user && isProfileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-mosque"></div>
      </div>
    )
  }

  if (!user) return null

  const displayName = profile?.name || user.user_metadata?.full_name || user.email?.split('@')[0]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-bold text-nordic-dark mb-2">
            Welcome back, {displayName}
          </h1>
          <p className="text-nordic-muted">
            Manage your elite property portfolio and saved listings.
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={logout}
            className="px-6 py-2 border border-red-200 text-red-500 rounded-md hover:bg-red-50 transition-colors font-medium"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Profile Info */}
        <div className="lg:col-span-1 space-y-8">
          <Card className="flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center overflow-hidden border-2 border-mosque/20">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span className="material-icons text-mosque text-5xl">person</span>
                )}
              </div>
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-mosque text-white rounded-full flex items-center justify-center shadow-md hover:bg-mosque/90 transition-colors"
                title="Edit profile photo"
              >
                <span className="material-icons text-xs">edit</span>
              </button>
            </div>
            <h2 className="text-2xl font-bold text-nordic-dark">{displayName}</h2>
            <p className="text-nordic-muted mb-6">{user.email}</p>
            <div className="w-full pt-6 border-t border-bg-light space-y-4 text-left">
              <div className="flex justify-between items-center">
                <span className="text-nordic-muted">Member Since</span>
                <span className="font-medium text-nordic-dark">
                  {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>
              {profile?.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-nordic-muted">Phone</span>
                  <span className="font-medium text-nordic-dark">{profile.phone}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-nordic-muted">Profile Status</span>
                <span className="bg-mosque/10 text-mosque px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">
                  Verified
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-nordic-muted">Saved Properties</span>
                <span className="font-medium text-nordic-dark">{isFavoritesLoading ? '...' : favorites.length}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-nordic-dark mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="w-full text-left px-4 py-3 rounded-md hover:bg-bg-light text-nordic-dark transition-colors flex items-center gap-3 group"
              >
                <span className="material-icons text-mosque group-hover:scale-110 transition-transform">
                  manage_accounts
                </span>
                <div>
                  <p className="font-medium">Edit Profile</p>
                  <p className="text-xs text-nordic-muted">Update name, photo &amp; contact info</p>
                </div>
                <span className="material-icons text-nordic-muted/40 ml-auto text-sm">arrow_forward_ios</span>
              </button>
              <button
                onClick={() => setIsNotificationsOpen(true)}
                className="w-full text-left px-4 py-3 rounded-md hover:bg-bg-light text-nordic-dark transition-colors flex items-center gap-3 group"
              >
                <span className="material-icons text-mosque group-hover:scale-110 transition-transform">
                  notifications
                </span>
                <div>
                  <p className="font-medium">Notifications</p>
                  <p className="text-xs text-nordic-muted">Manage email &amp; alert preferences</p>
                </div>
                <span className="material-icons text-nordic-muted/40 ml-auto text-sm">arrow_forward_ios</span>
              </button>
              <button
                onClick={() => setIsPrivacyOpen(true)}
                className="w-full text-left px-4 py-3 rounded-md hover:bg-bg-light text-nordic-dark transition-colors flex items-center gap-3 group"
              >
                <span className="material-icons text-mosque group-hover:scale-110 transition-transform">
                  security
                </span>
                <div>
                  <p className="font-medium">Privacy &amp; Security</p>
                  <p className="text-xs text-nordic-muted">Password, sessions &amp; data</p>
                </div>
                <span className="material-icons text-nordic-muted/40 ml-auto text-sm">arrow_forward_ios</span>
              </button>
            </div>
          </Card>
        </div>

        {/* Right: Favorites */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-nordic-dark">Your Saved Listings</h2>
            <span className="text-nordic-muted">
              {isFavoritesLoading ? '...' : favorites.length} {favorites.length === 1 ? 'Property' : 'Properties'}
            </span>
          </div>

          {isFavoritesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[1, 2].map((i) => (
                <div key={i} className="h-72 bg-bg-light rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {favorites.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-nordic-muted/20 rounded-xl">
              <span className="material-icons text-nordic-muted/30 text-6xl mb-4 block">favorite_border</span>
              <p className="text-nordic-muted font-medium mb-2">No saved properties yet</p>
              <p className="text-sm text-nordic-muted/60">Browse listings and click the heart icon to save properties here.</p>
            </div>
          )}

          <button
            onClick={() => router.push('/')}
            className="w-full py-4 bg-white border border-nordic-muted/20 rounded-xl text-nordic-muted hover:border-primary/40 hover:text-mosque transition-all flex items-center justify-center gap-2"
          >
            <span className="material-icons">search</span>
            Browse Properties
          </button>
        </div>
      </div>

      {/* Modals */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
        profile={profile}
        onProfileUpdated={(updated) => {
          setProfile((prev) => prev ? { ...prev, ...updated } : prev)
        }}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        user={user}
        preferences={profile?.preferences?.notifications || null}
      />

      <PrivacySecurityModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        user={user}
      />
    </div>
  )
}
