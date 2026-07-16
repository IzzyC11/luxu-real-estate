'use client'

import React, { useState } from 'react'
import { RentalApplicationModal } from './RentalApplicationModal'

interface RentalSectionProps {
  property: {
    title: string
    address: string
    price: number
    status: string | null
  }
}

export const RentalSection: React.FC<RentalSectionProps> = ({ property }) => {
  const [isApplicationOpen, setIsApplicationOpen] = useState(false)

  return (
    <>
      <div className="bg-mosque/5 p-8 rounded-2xl border border-mosque/10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start gap-4 text-center sm:text-left">
          <div className="p-4 bg-white rounded-2xl text-mosque shadow-card hidden sm:block">
            <span className="material-icons text-2xl">description</span>
          </div>
          <div>
            <h3 className="font-bold text-nordic-dark text-lg">Rental Agreement Info</h3>
            <p className="text-nordic-muted">
              This property is available for long-term lease. Security deposit of 2 months and proof of income required.
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                Deposit: ${(property.price * 2).toLocaleString()}
              </span>
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                Min. Lease: 6 months
              </span>
              <span className="text-xs bg-mosque/10 text-mosque px-3 py-1 rounded-full font-bold">
                Income: 3× rent required
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsApplicationOpen(true)}
          className="whitespace-nowrap px-8 py-4 bg-mosque text-white rounded-xl font-bold hover:bg-mosque/90 transition-all shadow-lg shadow-mosque/20 flex items-center gap-2"
        >
          <span className="material-icons text-sm">assignment</span>
          Apply to Rent
        </button>
      </div>

      <RentalApplicationModal
        isOpen={isApplicationOpen}
        onClose={() => setIsApplicationOpen(false)}
        property={{
          title: property.title,
          address: property.address,
          price: property.price,
        }}
      />
    </>
  )
}
