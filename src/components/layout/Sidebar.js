'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  FiHome, 
  FiFilm, 
  FiFolder, 
  FiLogOut,
  FiSettings 
} from 'react-icons/fi'
import { useAuth } from '@/context/AuthContext'

const Sidebar = () => {
  const pathname = usePathname()
  const { logout } = useAuth()

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FiHome },
    { name: 'Movies', path: '/movies', icon: FiFilm },
    { name: 'Categories', path: '/categories', icon: FiFolder },
    // { name: 'Settings', path: '/settings', icon: FiSettings },
  ]

  return (
    <aside className="w-64 bg-dark-200 min-h-screen fixed left-0 top-0 border-r border-dark-300">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-dark-300">
        <h1 className="text-2xl font-bold">
          <span className="text-primary-600">Zax</span>
          <span className="text-white">Flix</span>
          {/* <span className="text-sm block text-gray-400">Admin</span> */}
        </h1>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.path || pathname?.startsWith(item.path + '/')
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${isActive 
                      ? 'bg-primary-600 text-white' 
                      : 'text-gray-400 hover:bg-dark-300 hover:text-white'
                    }
                  `}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="absolute bottom-4 left-0 right-0 px-4">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-dark-300 hover:text-white rounded-lg transition-all duration-200"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar