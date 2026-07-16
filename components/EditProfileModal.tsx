'use client'

import React, { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  user: any
  profile: {
    id: string
    name: string | null
    avatar_url: string | null
    phone: string | null
  } | null
  onProfileUpdated: (updated: { name: string; phone: string; avatar_url: string | null }) => void
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  profile,
  onProfileUpdated,
}) => {
  const [name, setName] = useState(profile?.name || user?.user_metadata?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile?.avatar_url || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Preview locally first
    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    try {
      const fileExt = file.name.split('.').pop()
      const filePath = `avatars/${user.id}-${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        toast.error('Failed to upload image. Using preview only.')
        return
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
      setAvatarUrl(data.publicUrl)
    } catch (err) {
      console.error('Storage error:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Name cannot be empty')
      return
    }

    setIsSubmitting(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: name.trim(),
          phone: phone.trim() || null,
          avatar_url: avatarUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error

      toast.success('Profile updated successfully!')
      onProfileUpdated({ name: name.trim(), phone: phone.trim(), avatar_url: avatarUrl || null })
      onClose()
    } catch (err: any) {
      console.error('Error updating profile:', err)
      toast.error(err?.message || 'Failed to update profile')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="p-8 border-b border-bg-light flex justify-between items-center bg-mosque/5">
          <div>
            <h3 className="text-2xl font-bold text-nordic-dark">Edit Profile</h3>
            <p className="text-nordic-muted text-sm mt-1">Update your personal information</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-nordic-muted hover:text-red-500 transition-all shadow-sm"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-mosque/20 bg-bg-light flex items-center justify-center shadow-lg">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-icons text-mosque text-5xl">person</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-mosque text-white rounded-full flex items-center justify-center shadow-lg hover:bg-mosque/90 transition-colors"
              >
                <span className="material-icons text-sm">photo_camera</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <p className="text-xs text-nordic-muted">Click the camera icon to change photo</p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
              <span className="material-icons text-mosque text-lg">person</span>
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-4 py-3 rounded-xl border border-bg-light bg-bg-light/40 focus:outline-none focus:ring-2 focus:ring-mosque/30 focus:border-mosque/40 text-nordic-dark transition-all"
              required
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
              <span className="material-icons text-mosque text-lg">email</span>
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={user?.email || ''}
                className="w-full px-4 py-3 rounded-xl border border-bg-light bg-bg-light/20 text-nordic-muted cursor-not-allowed"
                disabled
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <span className="text-xs bg-mosque/10 text-mosque px-2 py-1 rounded font-bold">Verified</span>
              </div>
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
              <span className="material-icons text-mosque text-lg">phone</span>
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full px-4 py-3 rounded-xl border border-bg-light bg-bg-light/40 focus:outline-none focus:ring-2 focus:ring-mosque/30 focus:border-mosque/40 text-nordic-dark transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-bg-light text-nordic-muted font-bold hover:border-nordic-muted/40 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-xl bg-mosque text-white font-bold shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <span className="material-icons text-sm">save</span>
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
