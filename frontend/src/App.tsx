import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import DecisionList from '@/pages/DecisionList'
import CreateDecision from '@/pages/CreateDecision'
import DecisionDetail from '@/pages/DecisionDetail'
import Timeline from '@/pages/Timeline'
import SearchPage from '@/pages/SearchPage'
import ChatPage from '@/pages/ChatPage'
import Settings from '@/pages/Settings'
import LandingPage from '@/pages/LandingPage'
import AboutPage from '@/pages/AboutPage'
import LenisProvider from '@/components/landing/LenisProvider'
import { ThemeProvider } from '@/hooks/useTheme'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes with Lenis Smooth Scrolling */}
          <Route
            path="/"
            element={
              <LenisProvider>
                <LandingPage />
              </LenisProvider>
            }
          />
          <Route
            path="/about"
            element={
              <LenisProvider>
                <AboutPage />
              </LenisProvider>
            }
          />

          {/* Dashboard Application Layout */}
          <Route element={<Layout />}>
            <Route path="/app" element={<Dashboard />} />
            <Route path="/decisions" element={<DecisionList />} />
            <Route path="/decisions/new" element={<CreateDecision />} />
            <Route path="/decisions/:id" element={<DecisionDetail />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
