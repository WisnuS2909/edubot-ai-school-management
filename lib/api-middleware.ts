import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth-nextauth'
import { UserRole } from '@/lib/permissions'

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: number
    role: UserRole
    username: string
    email: string
  }
}

export async function withAuth(
  handler: (req: AuthenticatedRequest, context?: any) => Promise<NextResponse>,
  allowedRoles?: UserRole[]
) {
  return async (req: NextRequest, context?: any) => {
    try {
      const session = await getServerSession(authOptions)
      
      if (!session?.user) {
        return NextResponse.json(
          { error: 'Unauthorized - Please sign in' },
          { status: 401 }
        )
      }

      const userRole = session.user.role as UserRole
      
      if (allowedRoles && !allowedRoles.includes(userRole)) {
        return NextResponse.json(
          { error: 'Forbidden - Insufficient permissions' },
          { status: 403 }
        )
      }

      // Attach user info to request
      const authenticatedReq = req as AuthenticatedRequest
      authenticatedReq.user = {
        id: parseInt(session.user.id),
        role: userRole,
        username: session.user.username,
        email: session.user.email
      }

      return await handler(authenticatedReq, context)
    } catch (error) {
      console.error('Auth middleware error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

export function handleApiError(error: unknown, defaultMessage: string = 'Internal server error') {
  console.error('API Error:', error)
  
  if (error instanceof Error) {
    // Don't expose sensitive error details in production
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.json(
        { error: error.message, stack: error.stack },
        { status: 500 }
      )
    }
    return NextResponse.json(
      { error: defaultMessage },
      { status: 500 }
    )
  }
  
  return NextResponse.json(
    { error: defaultMessage },
    { status: 500 }
  )
}

export function createSuccessResponse<T>(data: T, message?: string) {
  return NextResponse.json({
    success: true,
    message,
    data
  })
}

export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json({
    success: false,
    error: message
  }, { status })
}