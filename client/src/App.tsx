import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Auth from './pages/Auth'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { OnboardingGuard } from './components/auth/OnboardingGuard'
import AppLayout from './components/layout/AppLayout'
import { LoadingScreen } from './components/layout/LoadingScreen'

// Auth stays in the main bundle because it is the first page most visitors see.
const Chat = lazy(() => import('./pages/Chat'))
const Exercises = lazy(() => import('./pages/Exercises'))
const Home = lazy(() => import('./pages/Home'))
const Progress = lazy(() => import('./pages/Progress'))
const Speaking = lazy(() => import('./pages/Speaking'))
const StudyPath = lazy(() => import('./pages/StudyPath'))
const Vocabulary = lazy(() => import('./pages/Vocabulary'))
const WritingMock = lazy(() => import('./pages/WritingMock'))
const Interview = lazy(() => import('./pages/Interview'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const Settings = lazy(() => import('./pages/Settings'))

export default function App() {
  return (
    <Suspense fallback={<LoadingScreen title="Opening DevFluent" />}>
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<OnboardingGuard />}>
            <Route path="onboarding" element={<Onboarding />} />
            <Route element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route path="chat" element={<Chat />} />
              <Route path="vocabulary" element={<Vocabulary />} />
              <Route path="exercises" element={<Exercises />} />
              <Route path="speaking" element={<Speaking />} />
              <Route path="progress" element={<Progress />} />
              <Route path="settings" element={<Settings />} />
              <Route path="path" element={<StudyPath />} />
              <Route path="*" element={<Navigate to="/path" replace />} />
            </Route>
            <Route path="mock/writing" element={<WritingMock />} />
            <Route path="interview" element={<Interview />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
