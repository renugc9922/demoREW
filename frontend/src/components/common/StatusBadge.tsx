import type { ReactNode } from 'react'
export function StatusBadge({ children }: {children: ReactNode}) {
 const value = String(children).toLowerCase().replaceAll(' ', '-')
 return <span className={`status-badge status-${value}`}>{children}</span>
}
