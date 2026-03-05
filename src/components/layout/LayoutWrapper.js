'use client'

import { useAuth } from '@/context/AuthContext'
import Sidebar from './Sidebar'
import Header from './Header'
import { usePathname } from 'next/navigation'

const LayoutWrapper = ({ children }) => {
  const { loading } = useAuth()
  const pathname = usePathname()
  const isLoginPage = pathname === '/login'

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (isLoginPage) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-dark-100">
      <Sidebar />
      <Header />
      <main className="ml-64 pt-16 min-h-screen">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}

export default LayoutWrapper