'use client'

import React, { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface NotificationsModalProps {
  isOpen: boolean
  onClose: () => void
  user: any
  preferences: NotificationPreferences | null
}

interface NotificationPreferences {
  email_new_listings: boolean
  email_price_drops: boolean
  email_saved_searches: boolean
  email_newsletter: boolean
  push_visit_reminders: boolean
  push_agent_messages: boolean
  push_market_updates: boolean
}

const defaultPreferences: NotificationPreferences = {
  email_new_listings: true,
  email_price_drops: true,
  email_saved_searches: false,
  email_newsletter: true,
  push_visit_reminders: true,
  push_agent_messages: true,
  push_market_updates: false,
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  user,
  preferences: initialPreferences,
}) => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    initialPreferences || defaultPreferences
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  const toggle = (key: keyof NotificationPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          preferences: { notifications: prefs } as any,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error
      toast.success('Notification preferences saved!')
      onClose()
    } catch (err: any) {
      console.error('Error saving preferences:', err)
      toast.error(err?.message || 'Failed to save preferences')
    } finally {
      setIsSubmitting(false)
    }
  }

  const Toggle: React.FC<{ value: boolean; onChange: () => void; label: string; description: string }> = ({
    value,
    onChange,
    label,
    description,
  }) => (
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

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-bg-light flex justify-between items-center bg-mosque/5 flex-shrink-0">
          <div>
            <h3 className="text-2xl font-bold text-nordic-dark">Notifications</h3>
            <p className="text-nordic-muted text-sm mt-1">Control what updates you receive</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-nordic-muted hover:text-red-500 transition-all shadow-sm"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-8 space-y-6">
          {/* Email Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                <span className="material-icons text-mosque text-sm">email</span>
              </div>
              <h4 className="font-bold text-nordic-dark uppercase tracking-widest text-xs">Email Notifications</h4>
            </div>
            <div className="bg-bg-light/30 rounded-2xl px-5 divide-y divide-bg-light">
              <Toggle
                value={prefs.email_new_listings}
                onChange={() => toggle('email_new_listings')}
                label="New Listings"
                description="Get alerted when new properties match your saved searches"
              />
              <Toggle
                value={prefs.email_price_drops}
                onChange={() => toggle('email_price_drops')}
                label="Price Reductions"
                description="Receive updates when prices drop on your saved properties"
              />
              <Toggle
                value={prefs.email_saved_searches}
                onChange={() => toggle('email_saved_searches')}
                label="Saved Search Digest"
                description="Weekly summary of properties matching your criteria"
              />
              <Toggle
                value={prefs.email_newsletter}
                onChange={() => toggle('email_newsletter')}
                label="LuxeEstate Newsletter"
                description="Market insights, luxury living tips, and exclusive offers"
              />
            </div>
          </div>

          {/* Push Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-mosque/10 rounded-lg flex items-center justify-center">
                <span className="material-icons text-mosque text-sm">notifications</span>
              </div>
              <h4 className="font-bold text-nordic-dark uppercase tracking-widest text-xs">In-App Notifications</h4>
            </div>
            <div className="bg-bg-light/30 rounded-2xl px-5 divide-y divide-bg-light">
              <Toggle
                value={prefs.push_visit_reminders}
                onChange={() => toggle('push_visit_reminders')}
                label="Visit Reminders"
                description="Reminders 24 hours before your scheduled property visits"
              />
              <Toggle
                value={prefs.push_agent_messages}
                onChange={() => toggle('push_agent_messages')}
                label="Agent Messages"
                description="Instant alerts when an elite agent replies to your inquiry"
              />
              <Toggle
                value={prefs.push_market_updates}
                onChange={() => toggle('push_market_updates')}
                label="Market Updates"
                description="Real-time changes in the luxury real estate market"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-bg-light flex gap-3 flex-shrink-0 bg-white">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-bg-light text-nordic-muted font-bold hover:border-nordic-muted/40 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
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
                Save Preferences
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
