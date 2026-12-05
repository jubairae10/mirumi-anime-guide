import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './components/AuthProvider'
import Shell from './components/Shell'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import MoodPage from './pages/MoodPage'
import AnimePage from './pages/AnimePage'
import LibraryPage from './pages/LibraryPage'
import GuidePage from './pages/GuidePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loader"><span/><span/><span/></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RoutedApp() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/moods" element={<MoodPage />} />
        <Route path="/anime/:id" element={<AnimePage />} />
        <Route path="/library" element={<Protected><LibraryPage /></Protected>} />
        <Route path="/guide" element={<Protected><GuidePage /></Protected>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  )
}

export default function App() {
  return <AuthProvider><RoutedApp /></AuthProvider>
}
