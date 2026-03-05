const Card = ({ children, className = '' }) => {
  return (
    <div className={`bg-dark-200 rounded-lg p-6 border border-dark-300 ${className}`}>
      {children}
    </div>
  )
}

export default Card