import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/Button'
import { formatModifier } from '@tptoolkit/shared'

interface CharacterSummary {
  id: string
  name: string
  level: number
  race: string
  class: string
  background: string
  currentHp: number
  maxHp: number
  armorClass: number
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data: characters, isLoading } = useQuery<CharacterSummary[]>({
    queryKey: ['characters'],
    queryFn: () => api.get('/characters').then((r) => r.data),
  })

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            Welcome, {user?.displayName ?? user?.username}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Your adventurers await</p>
        </div>
        <Link to="/characters/new">
          <Button>+ New Character</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-800" />
          ))}
        </div>
      ) : characters?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-700 p-12 text-center">
          <div className="text-4xl mb-3">🎲</div>
          <p className="text-gray-400">No characters yet.</p>
          <Link to="/characters/new" className="mt-3 inline-block">
            <Button>Create your first character</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {characters?.map((char) => (
            <Link
              key={char.id}
              to={`/characters/${char.id}`}
              className="flex items-center justify-between rounded-xl border border-gray-700 bg-gray-900 p-4 transition-colors hover:border-amber-600 hover:bg-gray-800"
            >
              <div>
                <h2 className="font-semibold text-gray-100">{char.name}</h2>
                <p className="text-sm text-gray-500">
                  Level {char.level} · {char.race} {char.class} · {char.background}
                </p>
              </div>
              <div className="flex gap-4 text-center text-sm">
                <div>
                  <div className="font-bold text-red-400">{char.currentHp}/{char.maxHp}</div>
                  <div className="text-xs text-gray-500">HP</div>
                </div>
                <div>
                  <div className="font-bold text-blue-400">{char.armorClass}</div>
                  <div className="text-xs text-gray-500">AC</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
