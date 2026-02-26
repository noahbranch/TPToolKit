import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-950">
      {/* Top nav — desktop */}
      <header className="hidden border-b border-gray-800 bg-gray-900 md:flex items-center justify-between px-6 py-3">
        <Link to="/dashboard" className="flex items-center gap-2 text-amber-400 font-bold text-lg">
          ⚔️ TPToolKit
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-100 transition-colors">Characters</Link>
          {user?.role === 'DM' && (
            <Link to="/sessions" className="text-gray-400 hover:text-gray-100 transition-colors">Sessions</Link>
          )}
          <Link to="/reference" className="text-gray-400 hover:text-gray-100 transition-colors">Reference</Link>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-500">{user?.displayName ?? user?.username}</span>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition-colors">Sign out</button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom nav — mobile */}
      <nav className="fixed bottom-0 left-0 right-0 flex border-t border-gray-800 bg-gray-900 md:hidden">
        {[
          { to: '/dashboard', icon: '🧙', label: 'Characters' },
          { to: '/characters/new', icon: '➕', label: 'New' },
          ...(user?.role === 'DM' ? [{ to: '/sessions', icon: '📖', label: 'Sessions' }] : []),
          { to: '/reference', icon: '📚', label: 'Reference' },
        ].map(({ to, icon, label }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-gray-500 hover:text-amber-400 transition-colors"
          >
            <span className="text-xl leading-none">{icon}</span>
            <span className="text-[10px]">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
