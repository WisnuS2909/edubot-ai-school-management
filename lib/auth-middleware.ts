import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAdmin = token?.role === 'KURIKULUM'
    const isGuru = token?.role === 'GURU'
    const isSiswa = token?.role === 'SISWA'

    const { pathname } = req.nextUrl

    // Admin routes
    if (pathname.startsWith('/kurikulum') && !isAdmin) {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // Teacher routes
    if (pathname.startsWith('/guru') && !isGuru && !isAdmin) {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // Student routes
    if (pathname.startsWith('/siswa') && !isSiswa && !isAdmin) {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // API routes protection
    if (pathname.startsWith('/api/kurikulum') && !isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (pathname.startsWith('/api/guru') && !isGuru && !isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (pathname.startsWith('/api/siswa') && !isSiswa && !isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
  }
)

export const config = {
  matcher: [
    '/kurikulum/:path*',
    '/guru/:path*', 
    '/siswa/:path*',
    '/api/kurikulum/:path*',
    '/api/guru/:path*',
    '/api/siswa/:path*'
  ]
}