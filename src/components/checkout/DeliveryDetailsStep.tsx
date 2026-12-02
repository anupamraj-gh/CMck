import { memo } from 'react'
import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useContent } from '@/config/content'
import { GoogleLocationPicker } from '@/components/checkout/GoogleLocationPicker'
import type { CustomerInfo, DeliveryInfo } from '@/types'

export interface DeliveryDetailsStepProps {
  delivery: DeliveryInfo
  customer: CustomerInfo
  minDate: string
  maxDate: string
  errors: Partial<Record<keyof DeliveryInfo, string>>
  customerErrors: Partial<Record<keyof CustomerInfo, string>>
  onCustomerChange: (field: keyof CustomerInfo, value: string) => void
  onLocationSelect: (location: string, drivingDistanceMeters: number) => void
  onCustomerBlur: (field: keyof CustomerInfo) => void
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  /** Fired when a field loses focus, so this step's own fields can validate one at a time. */
  onBlur: (field: keyof DeliveryInfo) => void
}

/**
 * The "Delivery Details" checkout section's fields — same markup, same classes, same field
 * behaviour as before. The card wrapper and heading are now owned by CheckoutStepCard. Memoized so
 * typing in Customer Information (a sibling, unrelated slice of checkout state) doesn't force
 * this step to re-render too.
 */
export const DeliveryDetailsStep = memo(function DeliveryDetailsStep({
  delivery,
  customer,
  minDate,
  maxDate,
  errors,
  customerErrors,
  onCustomerChange,
  onLocationSelect,
  onCustomerBlur,
  onDateChange,
  onTimeChange,
  onBlur,
}: DeliveryDetailsStepProps) {
  const deliveryTimeSlots = useContent().deliveryTimeSlots
  const indiaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const indiaHour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(new Date()))
  const afternoonSlotUnavailable = delivery.preferredDate === indiaDate && indiaHour >= 16
  const [isMapOpen, setIsMapOpen] = useState(false)

  return (
    <>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label htmlFor="address">Address *</Label>
          {customerErrors.address && <p id="address-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">{customerErrors.address}</p>}
          <Input id="address" value={customer.address} onChange={(e) => onCustomerChange('address', e.target.value)} onBlur={() => onCustomerBlur('address')} placeholder="House/flat, street, area, landmark" className="mt-1.5" aria-invalid={!!customerErrors.address} aria-describedby={customerErrors.address ? 'address-error' : undefined} />
        </div>
        <div>
          <Label htmlFor="pinCode">PIN Code *</Label>
          {customerErrors.pinCode && <p id="pinCode-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">{customerErrors.pinCode}</p>}
          <Input id="pinCode" value={customer.pinCode} onChange={(e) => onCustomerChange('pinCode', e.target.value)} onBlur={() => onCustomerBlur('pinCode')} placeholder="6-digit PIN code" inputMode="numeric" className="mt-1.5" aria-invalid={!!customerErrors.pinCode} aria-describedby={customerErrors.pinCode ? 'pinCode-error' : undefined} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="googleLocation">Google Location *</Label>
          {customerErrors.googleLocation && <p id="googleLocation-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">{customerErrors.googleLocation}</p>}
          <button id="googleLocation" type="button" onClick={() => setIsMapOpen(true)} aria-invalid={!!customerErrors.googleLocation} aria-describedby={customerErrors.googleLocation ? 'googleLocation-error' : undefined} className="mt-1.5 flex h-12 w-full items-center gap-3 rounded-2xl border-2 border-ink/15 bg-paper px-4 text-left text-sm text-ink transition-colors hover:border-coral-deep focus-visible:outline-none focus-visible:border-coral-deep focus-visible:ring-4 focus-visible:ring-coral/20">
            <MapPin className="h-4 w-4 shrink-0 text-coral-deep" />
            <span className="min-w-0 flex-1 truncate">{customer.googleLocation ? 'Location selected' : 'Choose your location on the map'}</span>
            <span className="shrink-0 font-bold text-coral-deep">{customer.googleLocation ? 'Change' : 'Choose'}</span>
          </button>
          {customer.googleLocation && <a href={customer.googleLocation} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block max-w-full truncate text-xs text-ink-soft underline underline-offset-2 hover:text-coral-deep">Open selected location in Google Maps</a>}
        </div>
        <div>
          <Label htmlFor="date">Preferred Delivery Date *</Label>
          {errors.preferredDate && <p id="date-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">{errors.preferredDate}</p>}
          <Input
            id="date"
            type="date"
            min={minDate}
            max={maxDate}
            value={delivery.preferredDate}
            onChange={(e) => onDateChange(e.target.value)}
            onBlur={() => onBlur('preferredDate')}
            className="mt-1.5"
            aria-invalid={!!errors.preferredDate}
            aria-describedby={errors.preferredDate ? 'date-error' : undefined}
          />
        </div>
        <div>
          <Label id="time-label">Preferred Delivery Time *</Label>
          {errors.preferredTime && <p id="time-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">{errors.preferredTime}</p>}
          <Select value={delivery.preferredTime} onValueChange={onTimeChange}>
            <SelectTrigger
              className="mt-1.5"
              onBlur={() => onBlur('preferredTime')}
              aria-labelledby="time-label"
              aria-invalid={!!errors.preferredTime}
              aria-describedby={errors.preferredTime ? 'time-error' : undefined}
            >
              <SelectValue placeholder="Select time slot" />
            </SelectTrigger>
            <SelectContent>
              {deliveryTimeSlots.map((slot) => (
                <SelectItem key={slot} value={slot} disabled={afternoonSlotUnavailable && slot.startsWith('3:00 PM')}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {isMapOpen && <GoogleLocationPicker value={customer.googleLocation ?? ''} drivingDistanceMeters={customer.googleLocationDrivingDistanceMeters} onSelect={(location, distance) => { onLocationSelect(location, distance); setIsMapOpen(false) }} onClose={() => setIsMapOpen(false)} />}
    </>
  )
})
