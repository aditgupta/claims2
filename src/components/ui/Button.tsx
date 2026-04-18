import { cn } from '@/lib/utils'
import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: Props) {
  const variants: Record<Variant, string> = {
    primary:
      'bg-amber-500 text-white hover:bg-amber-600 shadow-sm focus-visible:ring-amber-400',
    secondary:
      'bg-stone-100 text-stone-900 hover:bg-stone-200 focus-visible:ring-stone-300',
    ghost: 'text-stone-700 hover:bg-stone-100 focus-visible:ring-stone-200',
    destructive:
      'bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-red-400',
    outline:
      'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50 focus-visible:ring-stone-300',
  }
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-9 px-4 text-sm',
    lg: 'h-10 px-5 text-sm',
  }
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
