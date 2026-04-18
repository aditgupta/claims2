import { cn } from '@/lib/utils'
import { AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react'
import type { HTMLAttributes, ReactNode } from 'react'

type Variant = 'info' | 'warning' | 'destructive' | 'success'

interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: Variant
  title?: ReactNode
}

export function Alert({
  className,
  variant = 'info',
  title,
  children,
  ...props
}: Props) {
  const styles: Record<Variant, { wrap: string; icon: ReactNode }> = {
    info: {
      wrap: 'bg-sky-50 border-sky-200 text-sky-900',
      icon: <Info className="h-4 w-4 text-sky-600" />,
    },
    warning: {
      wrap: 'bg-amber-50 border-amber-200 text-amber-900',
      icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
    },
    destructive: {
      wrap: 'bg-red-50 border-red-200 text-red-900',
      icon: <XCircle className="h-4 w-4 text-red-600" />,
    },
    success: {
      wrap: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
    },
  }
  const v = styles[variant]
  return (
    <div
      className={cn(
        'flex gap-3 rounded-lg border px-4 py-3 text-sm',
        v.wrap,
        className,
      )}
      {...props}
    >
      <div className="mt-0.5 shrink-0">{v.icon}</div>
      <div className="flex-1">
        {title && <div className="font-medium mb-0.5">{title}</div>}
        <div className="text-sm opacity-90">{children}</div>
      </div>
    </div>
  )
}
