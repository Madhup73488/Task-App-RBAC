interface Props {
  className?: string
  children: React.ReactNode
}

export default function PageHeader({ className = '', children }: Props) {
  return (
    <div className={`px-4 py-4 md:px-8 md:py-6 border-b border-gray-200 bg-white ${className}`}>
      {children}
    </div>
  )
}
