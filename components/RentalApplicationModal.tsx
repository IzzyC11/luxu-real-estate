'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'

interface RentalApplicationModalProps {
  isOpen: boolean
  onClose: () => void
  property: {
    title: string
    address: string
    price: number
  }
}

type Step = 1 | 2 | 3

interface ApplicationData {
  // Step 1 - Personal Info
  firstName: string
  lastName: string
  email: string
  phone: string
  currentAddress: string
  // Step 2 - Employment
  employmentStatus: string
  employer: string
  monthlyIncome: string
  yearsEmployed: string
  // Step 3 - Additional
  moveInDate: string
  leaseDuration: string
  adults: string
  children: string
  pets: string
  additionalNotes: string
}

export const RentalApplicationModal: React.FC<RentalApplicationModalProps> = ({
  isOpen,
  onClose,
  property,
}) => {
  const [step, setStep] = useState<Step>(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const [data, setData] = useState<ApplicationData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    currentAddress: '',
    employmentStatus: 'employed',
    employer: '',
    monthlyIncome: '',
    yearsEmployed: '',
    moveInDate: '',
    leaseDuration: '12',
    adults: '1',
    children: '0',
    pets: 'none',
    additionalNotes: '',
  })

  if (!isOpen) return null

  const update = (field: keyof ApplicationData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }))
  }

  const validateStep = (): boolean => {
    if (step === 1) {
      if (!data.firstName || !data.lastName || !data.email || !data.phone) {
        toast.error('Please fill in all required personal information')
        return false
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        toast.error('Please enter a valid email address')
        return false
      }
    }
    if (step === 2) {
      if (!data.employer || !data.monthlyIncome) {
        toast.error('Please provide your employment and income details')
        return false
      }
    }
    if (step === 3) {
      if (!data.moveInDate) {
        toast.error('Please select a desired move-in date')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (validateStep()) {
      setStep((s) => (s < 3 ? ((s + 1) as Step) : s))
    }
  }

  const handleSubmit = async () => {
    if (!validateStep()) return

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((r) => setTimeout(r, 2000))

    setIsSubmitting(false)
    setIsSubmitted(true)
  }

  const handleClose = () => {
    setStep(1)
    setIsSubmitted(false)
    setData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      currentAddress: '',
      employmentStatus: 'employed',
      employer: '',
      monthlyIncome: '',
      yearsEmployed: '',
      moveInDate: '',
      leaseDuration: '12',
      adults: '1',
      children: '0',
      pets: 'none',
      additionalNotes: '',
    })
    onClose()
  }

  const steps = [
    { num: 1, label: 'Personal Info', icon: 'person' },
    { num: 2, label: 'Employment', icon: 'work' },
    { num: 3, label: 'Details', icon: 'assignment' },
  ]

  const InputField: React.FC<{
    label: string
    icon: string
    children: React.ReactNode
    required?: boolean
  }> = ({ label, icon, children, required }) => (
    <div className="space-y-2">
      <label className="text-xs font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
        <span className="material-icons text-mosque text-base">{icon}</span>
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  )

  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-bg-light bg-bg-light/40 focus:outline-none focus:ring-2 focus:ring-mosque/30 focus:border-mosque/40 text-nordic-dark transition-all text-sm'
  const selectCls =
    'w-full px-4 py-3 rounded-xl border border-bg-light bg-bg-light/40 focus:outline-none focus:ring-2 focus:ring-mosque/30 focus:border-mosque/40 text-nordic-dark transition-all text-sm appearance-none'

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm" onClick={handleClose} />
        <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 text-center p-12">
          <div className="w-20 h-20 bg-mosque/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-icons text-mosque text-4xl">check_circle</span>
          </div>
          <h3 className="text-2xl font-bold text-nordic-dark mb-3">Application Submitted!</h3>
          <p className="text-nordic-muted mb-2">
            Your rental application for <strong className="text-nordic-dark">{property.title}</strong> has been received.
          </p>
          <p className="text-sm text-nordic-muted mb-8">
            An elite agent will review your application and contact you within 24 hours.
          </p>
          <div className="bg-mosque/5 rounded-2xl p-5 border border-mosque/10 mb-8 text-left space-y-2">
            <p className="text-xs text-nordic-muted font-bold uppercase tracking-wider">Application Summary</p>
            <p className="text-sm text-nordic-dark font-semibold">{data.firstName} {data.lastName}</p>
            <p className="text-xs text-nordic-muted">{data.email}</p>
            <p className="text-xs text-nordic-muted">Move-in: {data.moveInDate} · Lease: {data.leaseDuration} months</p>
          </div>
          <button
            onClick={handleClose}
            className="w-full py-4 bg-mosque text-white font-bold rounded-2xl shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-bg-light flex justify-between items-start bg-mosque/5 flex-shrink-0">
          <div>
            <h3 className="text-xl font-bold text-nordic-dark">Rental Application</h3>
            <p className="text-nordic-muted text-sm mt-1 flex items-center gap-1">
              <span className="material-icons text-mosque text-xs">location_on</span>
              {property.address}
            </p>
            <p className="text-mosque font-bold mt-1">${property.price.toLocaleString()}/mo</p>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-nordic-muted hover:text-red-500 transition-all shadow-sm flex-shrink-0"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center px-8 py-5 border-b border-bg-light flex-shrink-0">
          {steps.map((s, idx) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step > s.num
                      ? 'bg-mosque text-white'
                      : step === s.num
                      ? 'bg-mosque text-white shadow-lg shadow-mosque/30'
                      : 'bg-bg-light text-nordic-muted'
                  }`}
                >
                  {step > s.num ? (
                    <span className="material-icons text-xs">check</span>
                  ) : (
                    s.num
                  )}
                </div>
                <span
                  className={`text-xs font-bold hidden sm:block ${
                    step === s.num ? 'text-nordic-dark' : 'text-nordic-muted'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 transition-all ${
                    step > s.num ? 'bg-mosque' : 'bg-bg-light'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-8 space-y-5">
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="First Name" icon="badge" required>
                  <input
                    type="text"
                    value={data.firstName}
                    onChange={(e) => update('firstName', e.target.value)}
                    placeholder="John"
                    className={inputCls}
                  />
                </InputField>
                <InputField label="Last Name" icon="badge" required>
                  <input
                    type="text"
                    value={data.lastName}
                    onChange={(e) => update('lastName', e.target.value)}
                    placeholder="Smith"
                    className={inputCls}
                  />
                </InputField>
              </div>
              <InputField label="Email Address" icon="email" required>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="john@example.com"
                  className={inputCls}
                />
              </InputField>
              <InputField label="Phone Number" icon="phone" required>
                <input
                  type="tel"
                  value={data.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className={inputCls}
                />
              </InputField>
              <InputField label="Current Address" icon="home">
                <input
                  type="text"
                  value={data.currentAddress}
                  onChange={(e) => update('currentAddress', e.target.value)}
                  placeholder="123 Main St, City, State"
                  className={inputCls}
                />
              </InputField>
            </>
          )}

          {step === 2 && (
            <>
              <InputField label="Employment Status" icon="work" required>
                <select
                  value={data.employmentStatus}
                  onChange={(e) => update('employmentStatus', e.target.value)}
                  className={selectCls}
                >
                  <option value="employed">Employed Full-Time</option>
                  <option value="part_time">Employed Part-Time</option>
                  <option value="self_employed">Self-Employed</option>
                  <option value="retired">Retired</option>
                  <option value="student">Student</option>
                  <option value="other">Other</option>
                </select>
              </InputField>
              <InputField label="Employer / Company" icon="business" required>
                <input
                  type="text"
                  value={data.employer}
                  onChange={(e) => update('employer', e.target.value)}
                  placeholder="Company name or 'Self-Employed'"
                  className={inputCls}
                />
              </InputField>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Monthly Income (USD)" icon="attach_money" required>
                  <input
                    type="number"
                    value={data.monthlyIncome}
                    onChange={(e) => update('monthlyIncome', e.target.value)}
                    placeholder="5000"
                    min="0"
                    className={inputCls}
                  />
                </InputField>
                <InputField label="Years Employed" icon="schedule">
                  <input
                    type="number"
                    value={data.yearsEmployed}
                    onChange={(e) => update('yearsEmployed', e.target.value)}
                    placeholder="2"
                    min="0"
                    max="50"
                    className={inputCls}
                  />
                </InputField>
              </div>
              {/* Income Ratio Check */}
              {data.monthlyIncome && (
                <div
                  className={`rounded-2xl p-4 border flex items-start gap-3 ${
                    parseInt(data.monthlyIncome) >= property.price * 3
                      ? 'bg-green-50 border-green-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <span
                    className={`material-icons text-xl ${
                      parseInt(data.monthlyIncome) >= property.price * 3 ? 'text-green-600' : 'text-amber-600'
                    }`}
                  >
                    {parseInt(data.monthlyIncome) >= property.price * 3 ? 'check_circle' : 'info'}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        parseInt(data.monthlyIncome) >= property.price * 3 ? 'text-green-800' : 'text-amber-800'
                      }`}
                    >
                      {parseInt(data.monthlyIncome) >= property.price * 3
                        ? 'Income meets requirements'
                        : 'Income below recommended threshold'}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        parseInt(data.monthlyIncome) >= property.price * 3 ? 'text-green-700' : 'text-amber-700'
                      }`}
                    >
                      Recommended: ${(property.price * 3).toLocaleString()}/mo (3× rent). Your income: $
                      {parseInt(data.monthlyIncome).toLocaleString()}/mo
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Desired Move-In" icon="calendar_today" required>
                  <input
                    type="date"
                    value={data.moveInDate}
                    onChange={(e) => update('moveInDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={inputCls}
                  />
                </InputField>
                <InputField label="Lease Duration" icon="event_repeat">
                  <select
                    value={data.leaseDuration}
                    onChange={(e) => update('leaseDuration', e.target.value)}
                    className={selectCls}
                  >
                    <option value="3">3 Months</option>
                    <option value="6">6 Months</option>
                    <option value="12">12 Months</option>
                    <option value="24">24 Months</option>
                  </select>
                </InputField>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <InputField label="Adults" icon="group">
                  <select
                    value={data.adults}
                    onChange={(e) => update('adults', e.target.value)}
                    className={selectCls}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </InputField>
                <InputField label="Children" icon="child_care">
                  <select
                    value={data.children}
                    onChange={(e) => update('children', e.target.value)}
                    className={selectCls}
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </InputField>
                <InputField label="Pets" icon="pets">
                  <select
                    value={data.pets}
                    onChange={(e) => update('pets', e.target.value)}
                    className={selectCls}
                  >
                    <option value="none">None</option>
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="other">Other</option>
                    <option value="multiple">Multiple</option>
                  </select>
                </InputField>
              </div>
              <InputField label="Additional Notes" icon="notes">
                <textarea
                  value={data.additionalNotes}
                  onChange={(e) => update('additionalNotes', e.target.value)}
                  placeholder="Any additional information you'd like to share with the landlord..."
                  rows={4}
                  className={`${inputCls} resize-none`}
                />
              </InputField>
              {/* Summary */}
              <div className="bg-mosque/5 rounded-2xl p-5 border border-mosque/10">
                <p className="text-xs font-bold text-nordic-muted uppercase tracking-wider mb-3">Application Summary</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-nordic-muted">Applicant:</span>
                  <span className="text-nordic-dark font-semibold">{data.firstName} {data.lastName}</span>
                  <span className="text-nordic-muted">Monthly Rent:</span>
                  <span className="text-mosque font-bold">${property.price.toLocaleString()}</span>
                  <span className="text-nordic-muted">Security Deposit:</span>
                  <span className="text-nordic-dark font-semibold">${(property.price * 2).toLocaleString()}</span>
                  <span className="text-nordic-muted">Lease Term:</span>
                  <span className="text-nordic-dark font-semibold">{data.leaseDuration} months</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-bg-light flex gap-3 flex-shrink-0 bg-white">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as Step) : s))}
              className="px-6 py-3 rounded-xl border border-bg-light text-nordic-muted font-bold hover:border-nordic-muted/40 transition-all flex items-center gap-2"
            >
              <span className="material-icons text-sm">arrow_back</span>
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={handleNext}
              className="flex-1 py-3 rounded-xl bg-mosque text-white font-bold shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all flex items-center justify-center gap-2"
            >
              Next Step
              <span className="material-icons text-sm">arrow_forward</span>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-xl bg-mosque text-white font-bold shadow-lg shadow-mosque/20 hover:bg-mosque/90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <span className="material-icons text-sm">send</span>
                  Submit Application
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
