'use client'

import { useAuth } from '@/context/AuthContext'

const Header = () => {
  const { user } = useAuth()

  return (
    <header className="h-16 bg-dark-200 border-b border-dark-300 fixed top-0 right-0 left-64 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <h2 className="text-lg font-medium text-white">
          Welcome back, {user?.username || 'Admin'}
        </h2>
         
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
            <span className="text-white font-semibold">
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </span>
          </div>
        </div>
      </div>
    </header> 
  )
}

export default Header