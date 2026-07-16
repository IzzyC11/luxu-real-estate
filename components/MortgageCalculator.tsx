'use client'

import React, { useState } from 'react'

interface MortgageCalculatorProps {
  propertyPrice: number
}

export const MortgageCalculator: React.FC<MortgageCalculatorProps> = ({ propertyPrice }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [downPaymentPct, setDownPaymentPct] = useState(20)
  const [interestRate, setInterestRate] = useState(6.5)
  const [loanTermYears, setLoanTermYears] = useState(30)

  const downPayment = (propertyPrice * downPaymentPct) / 100
  const loanAmount = propertyPrice - downPayment
  const monthlyRate = interestRate / 100 / 12
  const totalPayments = loanTermYears * 12

  let monthlyPayment = 0
  if (monthlyRate > 0) {
    monthlyPayment =
      (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1)
  } else {
    monthlyPayment = loanAmount / totalPayments
  }

  const totalCost = monthlyPayment * totalPayments
  const totalInterest = totalCost - loanAmount

  return (
    <>
      <div className="bg-mosque/5 p-8 rounded-2xl border border-mosque/10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start gap-4 text-center sm:text-left">
          <div className="p-4 bg-white rounded-2xl text-mosque shadow-card hidden sm:block">
            <span className="material-icons text-2xl">calculate</span>
          </div>
          <div>
            <h3 className="font-bold text-nordic-dark text-lg">Estimated Monthly Payment</h3>
            <p className="text-nordic-muted">
              Starting from{' '}
              <strong className="text-mosque">${Math.round(monthlyPayment).toLocaleString()}/mo</strong> with{' '}
              {downPaymentPct}% down at {interestRate}% APR
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                Down: ${downPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                Loan: ${loanAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                {loanTermYears}yr term
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="whitespace-nowrap px-8 py-4 bg-white border border-nordic-muted/20 rounded-xl font-bold hover:border-mosque transition-all text-nordic-dark shadow-sm hover:shadow-md flex items-center gap-2"
        >
          <span className="material-icons text-mosque text-sm">tune</span>
          Calculate Mortgage
        </button>
      </div>

      {/* Mortgage Calculator Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-bg-dark/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

          <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
            {/* Header */}
            <div className="p-8 border-b border-bg-light flex justify-between items-center bg-mosque/5">
              <div>
                <h3 className="text-2xl font-bold text-nordic-dark">Mortgage Calculator</h3>
                <p className="text-nordic-muted text-sm mt-1">
                  Property price: ${propertyPrice.toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-nordic-muted hover:text-red-500 transition-all shadow-sm"
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Down Payment Slider */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
                    <span className="material-icons text-mosque text-base">account_balance</span>
                    Down Payment
                  </label>
                  <span className="text-mosque font-bold">
                    {downPaymentPct}% — ${downPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                  className="w-full h-2 bg-bg-light rounded-full appearance-none cursor-pointer accent-mosque"
                />
                <div className="flex justify-between text-xs text-nordic-muted">
                  <span>5%</span>
                  <span>25%</span>
                  <span>50%</span>
                </div>
              </div>

              {/* Interest Rate */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
                    <span className="material-icons text-mosque text-base">percent</span>
                    Annual Interest Rate
                  </label>
                  <span className="text-mosque font-bold">{interestRate.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={12}
                  step={0.5}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full h-2 bg-bg-light rounded-full appearance-none cursor-pointer accent-mosque"
                />
                <div className="flex justify-between text-xs text-nordic-muted">
                  <span>2%</span>
                  <span>7%</span>
                  <span>12%</span>
                </div>
              </div>

              {/* Loan Term */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-nordic-dark uppercase tracking-wider flex items-center gap-2">
                  <span className="material-icons text-mosque text-base">schedule</span>
                  Loan Term
                </label>
                <div className="flex gap-3">
                  {[10, 15, 20, 30].map((years) => (
                    <button
                      key={years}
                      onClick={() => setLoanTermYears(years)}
                      className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${
                        loanTermYears === years
                          ? 'bg-mosque border-mosque text-white shadow-lg shadow-mosque/20'
                          : 'border-bg-light text-nordic-muted hover:border-mosque/30'
                      }`}
                    >
                      {years}yr
                    </button>
                  ))}
                </div>
              </div>

              {/* Results */}
              <div className="bg-mosque/5 rounded-2xl p-6 border border-mosque/10 space-y-4">
                <h4 className="text-xs font-bold text-nordic-muted uppercase tracking-widest">Payment Breakdown</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-mosque/10">
                    <p className="text-2xl font-bold text-mosque">
                      ${Math.round(monthlyPayment).toLocaleString()}
                    </p>
                    <p className="text-xs text-nordic-muted mt-1 font-medium">Monthly Payment</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-mosque/10">
                    <p className="text-2xl font-bold text-nordic-dark">
                      ${Math.round(totalInterest / 1000)}k
                    </p>
                    <p className="text-xs text-nordic-muted mt-1 font-medium">Total Interest</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-nordic-muted">Loan Amount</span>
                    <span className="font-semibold text-nordic-dark">
                      ${Math.round(loanAmount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-nordic-muted">Total Cost</span>
                    <span className="font-semibold text-nordic-dark">
                      ${Math.round(totalCost).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-nordic-muted text-center">
                * These are estimates only. Contact an agent for accurate financing options.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
