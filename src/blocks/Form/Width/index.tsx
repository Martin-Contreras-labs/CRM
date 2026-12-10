import * as React from 'react'

export const Width: React.FC<{
  children: React.ReactNode
  className?: string
  width?: number | string
}> = ({ children, className, width }) => {
  return (
    <div className={['mb-5', className].filter(Boolean).join(' ')} style={{ flexBasis: width ? `calc(${width}% - 0.75rem)` : '100%', flexGrow: 1, minWidth: '12rem' }}>
      {children}
    </div>
  )
}
