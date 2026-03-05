const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    active: 'bg-green-600 text-white',
    inactive: 'bg-dark-400 text-gray-300',
    default: 'bg-dark-300 text-gray-300',
    primary: 'bg-primary-600 text-white',
    success: 'bg-green-600 text-white',
    warning: 'bg-yellow-600 text-white',
    danger: 'bg-red-600 text-white',
    info: 'bg-blue-600 text-white',
  }

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

export default Badge