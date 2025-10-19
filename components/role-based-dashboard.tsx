'use client'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { KurikulumDashboard } from './dashboards/kurikulum-dashboard'
import { GuruDashboard } from './dashboards/guru-dashboard'
import { SiswaDashboard } from './dashboards/siswa-dashboard'
import { LoadingSpinner } from './ui/loading-spinner'

export function RoleBasedDashboard() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (!session) {
    redirect('/sign-in')
  }

  const userRole = session.user.role

  switch (userRole) {
    case 'KURIKULUM':
      return <KurikulumDashboard />
    case 'GURU':
      return <GuruDashboard />
    case 'SISWA':
      return <SiswaDashboard />
    default:
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Peran Tidak Dikenal
            </h1>
            <p className="text-gray-600">
              Peran pengguna Anda tidak dikenali. Silakan hubungi administrator.
            </p>
          </div>
        </div>
      )
  }
}