import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Layout } from './components/Layout'
import { CalendarPage, StatsPage, ProfilePage, AuthPage } from './pages'
import { useAuthStore, useBreakLogsStore } from './store'
import { supabase } from './lib/supabase'

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-secondary">Caricamento...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  return <>{children}</>
}

function App() {
  const { setUser, setLoading, user } = useAuthStore()
  const { setLogs, setReasons } = useBreakLogsStore()

  // Listen for auth changes
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => subscription.unsubscribe()
  }, [setUser, setLoading])

  // Fetch user data when logged in
  useEffect(() => {
    if (!user) {
      setLogs([])
      setReasons([])
      return
    }

    // Fetch break logs
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('break_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('broken_at', { ascending: false })

      if (!error && data) {
        setLogs(data)
      }
    }

    // Fetch reasons
    const fetchReasons = async () => {
      const { data, error } = await supabase
        .from('reasons')
        .select('*')
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .order('sort_order', { ascending: true })

      if (!error && data) {
        setReasons(data)
      }
    }

    fetchLogs()
    fetchReasons()

    // Subscribe to realtime changes
    const logsSubscription = supabase
      .channel('break_logs_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'break_logs',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          // Refetch logs on any change
          fetchLogs()
        }
      )
      .subscribe()

    return () => {
      logsSubscription.unsubscribe()
    }
  }, [user, setLogs, setReasons])

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CalendarPage />} />
            <Route path="stats" element={<StatsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  )
}

export default App
