
import type { HTMLAttributes } from 'react'

type CardVariant = 'default' | 'interactive'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

function Card({
  children,
  variant = 'default',
  className = '',
  ...props
}: CardProps) {
  const baseStyles = 'rounded-2xl border border-givie-light-blue bg-white shadow-sm'

  const variantStyles: Record<CardVariant, string> = {
    default: '',
    interactive: 'transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-givie-teal',
  }

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
