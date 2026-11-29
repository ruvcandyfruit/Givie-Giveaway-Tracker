
import type { HTMLAttributes } from 'react'

type BadgeVariant =
  | 'inbox'
  | 'to-collect'
  | 'collected'
  | 'expired'
  | 'category'
  | 'default'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

function Badge({
  children,
  variant = 'default',
  className = '',
  ...props
}: BadgeProps) {
  const baseStyles =
    'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium'

  const variantStyles: Record<BadgeVariant, string> = {
    inbox: 'bg-givie-light-blue text-givie-navy',
    'to-collect': 'bg-givie-lavender text-givie-navy',
    collected: 'bg-givie-teal text-givie-navy',
    expired: 'bg-givie-navy text-white',
    category: 'border border-givie-light-blue bg-white text-givie-blue',
    default: 'bg-givie-light-blue text-givie-navy',
  }

  return (
    <span
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}

export default Badge
