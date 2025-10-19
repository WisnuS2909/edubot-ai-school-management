'use client'

import { useSession } from 'next-auth/react'
import { UserRole, getPermissions, hasPermission } from '@/lib/permissions'

export function useAuth() {
  const { data: session, status } = useSession()
  
  const user = session?.user
  const isLoading = status === 'loading'
  const isAuthenticated = !!user
  
  const userRole = user?.role as UserRole | undefined
  const permissions = userRole ? getPermissions(userRole) : null
  
  const checkPermission = (permission: keyof ReturnType<typeof getPermissions>['can']) => {
    return userRole ? hasPermission(userRole, permission) : false
  }
  
  const isAdmin = userRole === 'KURIKULUM'
  const isGuru = userRole === 'GURU'
  const isSiswa = userRole === 'SISWA'
  
  return {
    user,
    isLoading,
    isAuthenticated,
    userRole,
    permissions,
    checkPermission,
    isAdmin,
    isGuru,
    isSiswa
  }
}