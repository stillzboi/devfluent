import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { GuestBanner } from './GuestBanner'
import Navbar from './Navbar'
import { PageLoading } from './PageLoading'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface">
      <Navbar />
      <GuestBanner />
      <main className="min-w-0 flex-1">
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
