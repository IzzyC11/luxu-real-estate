'use client'

import React, { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface PrivacySecurityModalProps {
  isOpen: boolean
  onClose: () => void
  user: any
}

export const PrivacySecurityModal: React.FC<PrivacySecurityModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const [activeTab, setActiveTab] = useState<'security' | 'privacy'>('security')

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  // Privacy settings
  const [profileVisible, setProfileVisible] = useState(true)
  const [showContactInfo, setShowContactInfo] = useState(false)
  const [allowDataAnalytics, setAllowDataAnalytics] = useState(true)
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false)

  // Delete account state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')

  if (!isOpen) return null

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields')
      return
    }

    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setIsChangingPassword(true)

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })

      if (error) throw error

      toast.success('Password updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      console.error('Error changing password:', err)
      toast.error(err?.message || 'Failed to update password')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleSavePrivacy = async () => {
    setIsSavingPrivacy(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          preferences: {
            privacy: {
              profile_visible: profileVisible,
              show_contact_info: showContactInfo,
              allow_data_analytics: allowDataAnalytics,
            },
          } as any,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error
      toast.success('Privacy settings saved!')
    } catch (err: any) {
      console.error('Error saving privacy:', err)
      toast.error(err?.message || 'Failed to save privacy settings')
    } finally {
      setIsSavingPrivacy(false)
    }
  }

  const PasswordInput: React.FC<{
    label: string
    value: string
    onChange: (v: string) => void
    placeholder: string
    icon: string
  }> = ({ label, value, onChange, placeholder, icon }) => {
    const [show, setShow] = useState(false)
    return (
      <div className="space-y-2">
        <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
          <span className="material-icons text-mosque text-lg">{icon}</span>
          {label}
        </label>
        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-3 pr-10 rounded-xl border border-bg-light bg-bg-light/40 focus:outline-none focus:ring-2 focus:ring-mosque/30 focus:border-mosque/40 text-nordic-dark transition-all"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-nordic-muted hover:text-nordic-dark"
          >
            <span className="material-icons text-sm">{show ? 'visibility_off' : 'visibility'}</span>
          </button>
        </div>
      </div>
    )
  }

  const Toggle: React.FC<{
    value: boolean
    onChange: () => void
    label: string
    description: string
  }> = ({ value, onChange, label, description }) => (
    <div className="flex items-center justify-between py-4 border-b border-bg-light last:border-0">
      <div className="flex-1 pr-4">
        <p className="font-semibold text-nordic-dark text-sm">{label}</p>
        <p className="text-xs text-nordic-muted mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 flex-shrink-0 ${
          value ? 'bg-mosque' : 'bg-nordic-muted/20'
        }`}
        aria-checked={value}
        role="switch"
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${
            value ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )

  const isOAuthUser = user?.app_metadata?.provider === 'google' || user?.app_metadata?.provider === 'github'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-bg-light flex justify-between items-center bg-mosque/5 flex-shrink-0">
          <div>
            <h3 className="text-2xl font-bold text-nordic-dark">Privacy &amp; Security</h3>
            <p className="text-nordic-muted text-sm mt-1">Manage your account security and data privacy</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-nordic-muted hover:text-red-500 transition-all shadow-sm"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-bg-light flex-shrink-0">
          {(['security', 'privacy'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? 'text-mosque border-b-2 border-mosque'
                  : 'text-nordic-muted hover:text-nordic-dark'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-8">
          {activeTab === 'security' && (
            <div className="space-y-8">
              {/* Change Password */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-mosque text-sm">lock</span>
                  </div>
                  <h4 className="font-bold text-nordic-dark">Change Password</h4>
                </div>

                {isOAuthUser ? (
                  <div className="bg-bg-light/60 rounded-2xl p-5 flex items-start gap-3">
                    <span className="material-icons text-nordic-muted text-xl">info</span>
                    <div>
                      <p className="text-sm font-semibold text-nordic-dark">
                        Signed in with {user.app_metadata.provider === 'google' ? 'Google' : 'GitHub'}
                      </p>
                      <p className="text-xs text-nordic-muted mt-1">
                        Password management is handled by your OAuth provider. Visit their account settings to change your password.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <PasswordInput
                      label="New Password"
                      value={newPassword}
                      onChange={setNewPassword}
                      placeholder="At least 8 characters"
                      icon="lock_reset"
                    />
                    <PasswordInput
                      label="Confirm New Password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Repeat new password"
                      icon="check_circle"
                    />
                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="w-full py-3 rounded-xl bg-mosque text-white font-bold shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                    >
                      {isChangingPassword ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <span className="material-icons text-sm">lock</span>
                          Update Password
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Active Sessions */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-mosque text-sm">devices</span>
                  </div>
                  <h4 className="font-bold text-nordic-dark">Active Sessions</h4>
                </div>
                <div className="bg-bg-light/30 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-3 py-2">
                    <div className="w-10 h-10 bg-mosque/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="material-icons text-mosque text-xl">computer</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-nordic-dark">Current Device</p>
                      <p className="text-xs text-nordic-muted">Web Browser • Active now</p>
                    </div>
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await supabase.auth.signOut({ scope: 'others' })
                    toast.success('All other sessions signed out')
                  }}
                  className="w-full mt-3 py-3 rounded-xl border border-red-200 text-red-500 text-sm font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-icons text-sm">logout</span>
                  Sign Out All Other Sessions
                </button>
              </div>

              {/* Danger Zone */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-red-500 text-sm">warning</span>
                  </div>
                  <h4 className="font-bold text-red-600">Danger Zone</h4>
                </div>
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full py-3 rounded-xl border border-red-200 text-red-500 text-sm font-bold hover:bg-red-50 transition-all"
                  >
                    Delete My Account
                  </button>
                ) : (
                  <div className="bg-red-50 rounded-2xl p-5 space-y-4 border border-red-200">
                    <p className="text-sm text-red-700 font-medium">
                      This action is <strong>permanent</strong>. Type <code className="bg-red-100 px-1 rounded">DELETE</code> to confirm.
                    </p>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Type DELETE to confirm"
                      className="w-full px-4 py-2 rounded-xl border border-red-200 text-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setShowDeleteConfirm(false)
                          setDeleteConfirmText('')
                        }}
                        className="flex-1 py-2 rounded-xl border border-red-200 text-red-500 text-sm font-bold hover:bg-white transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={deleteConfirmText !== 'DELETE'}
                        onClick={() => {
                          toast.error('Account deletion requires contacting support for this platform.')
                          setShowDeleteConfirm(false)
                          setDeleteConfirmText('')
                        }}
                        className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-all disabled:opacity-40"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-mosque text-sm">visibility</span>
                  </div>
                  <h4 className="font-bold text-nordic-dark">Profile Visibility</h4>
                </div>
                <div className="bg-bg-light/30 rounded-2xl px-5 divide-y divide-bg-light">
                  <Toggle
                    value={profileVisible}
                    onChange={() => setProfileVisible(!profileVisible)}
                    label="Public Profile"
                    description="Allow agents and other users to see your profile"
                  />
                  <Toggle
                    value={showContactInfo}
                    onChange={() => setShowContactInfo(!showContactInfo)}
                    label="Show Contact Information"
                    description="Display your phone number on your public profile"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-mosque text-sm">analytics</span>
                  </div>
                  <h4 className="font-bold text-nordic-dark">Data &amp; Analytics</h4>
                </div>
                <div className="bg-bg-light/30 rounded-2xl px-5 divide-y divide-bg-light">
                  <Toggle
                    value={allowDataAnalytics}
                    onChange={() => setAllowDataAnalytics(!allowDataAnalytics)}
                    label="Usage Analytics"
                    description="Help us improve by sharing anonymized usage data"
                  />
                </div>
              </div>

              <div className="bg-mosque/5 rounded-2xl p-5 border border-mosque/10">
                <div className="flex items-start gap-3">
                  <span className="material-icons text-mosque text-xl flex-shrink-0">shield</span>
                  <div>
                    <p className="text-sm font-semibold text-nordic-dark">Data Protection</p>
                    <p className="text-xs text-nordic-muted mt-1">
                      Your data is encrypted and stored securely. We never sell personal information to third parties.
                      View our{' '}
                      <a href="#" className="text-mosque underline hover:text-mosque/80">
                        Privacy Policy
                      </a>{' '}
                      for full details.
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSavePrivacy}
                disabled={isSavingPrivacy}
                className="w-full py-3 rounded-xl bg-mosque text-white font-bold shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSavingPrivacy ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <span className="material-icons text-sm">save</span>
                    Save Privacy Settings
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
