import type { ReactNode } from 'react'
export function PageHeader({ title, description, action }: {title:string;description:string;action?:ReactNode}) { return <div className="page-header"><div><div className="eyebrow">EMPLOYEE PORTAL</div><h1>{title}</h1><p>{description}</p></div>{action && <div className="page-header-action">{action}</div>}</div> }
