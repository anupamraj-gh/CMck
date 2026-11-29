import { memo } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CustomerInfo } from '@/types'

export interface CustomerInformationStepProps {
  customer: CustomerInfo
  errors: Partial<Record<keyof CustomerInfo, string>>
  onChange: (field: keyof CustomerInfo, value: string) => void
  onBlur: (field: keyof CustomerInfo) => void
}

/**
 * The "Customer Information" checkout section's fields — same markup, same classes, same
 * field-by-field behaviour as before. The card wrapper and heading are now owned by
 * CheckoutStepCard (shared across all four steps), so this renders only the fields themselves.
 * Each field wires aria-invalid/aria-describedby to its own error message (given a role="alert" so
 * screen readers announce it the moment it appears), so validation isn't a purely visual affair.
 * Memoized so typing in the Delivery Details step (a sibling, unrelated slice of checkout state)
 * doesn't force this field-heavy step to re-render too.
 */
export const CustomerInformationStep = memo(function CustomerInformationStep({
  customer,
  errors,
  onChange,
  onBlur,
}: CustomerInformationStepProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <Label htmlFor="fullName">Full Name *</Label>
        <Input
          id="fullName"
          value={customer.fullName}
          onChange={(e) => onChange('fullName', e.target.value)}
          onBlur={() => onBlur('fullName')}
          placeholder="Your full name"
          className="mt-1.5"
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
        />
        {errors.fullName && (
          <p id="fullName-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <Label htmlFor="mobile">Mobile Number *</Label>
        <Input
          id="mobile"
          value={customer.mobileNumber}
          onChange={(e) => onChange('mobileNumber', e.target.value)}
          onBlur={() => onBlur('mobileNumber')}
          placeholder="10-digit mobile number"
          inputMode="tel"
          className="mt-1.5"
          aria-invalid={!!errors.mobileNumber}
          aria-describedby={errors.mobileNumber ? 'mobile-error' : undefined}
        />
        {errors.mobileNumber && (
          <p id="mobile-error" role="alert" className="text-coral-deep text-xs font-bold mt-1">
            {errors.mobileNumber}
          </p>
        )}
      </div>

    </div>
  )
})
