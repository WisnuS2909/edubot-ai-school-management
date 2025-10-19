import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { userCreateSchema, userUpdateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'
import { UserRole } from '@/lib/permissions'

// GET all users (Kurikulum only)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    const result = await createPaginationResponse(
      { name: 'user' },
      query,
      {},
      {
        siswa: {
          select: {
            id: true,
            nisn: true,
            nama: true,
            score: true
          }
        },
        guru: {
          select: {
            id: true,
            nama: true,
            rombel: true,
            mapel: true,
            walikelas: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Users retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])

// POST create new user (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = userCreateSchema.parse(body)
    
    // Check if user with same username or email already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: validatedData.username },
          { email: validatedData.email }
        ]
      }
    })
    
    if (existingUser) {
      return createErrorResponse('Username or email already exists', 409)
    }
    
    const user = await prisma.user.create({
      data: validatedData,
      select: {
        id: true,
        nama: true,
        username: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true
      }
    })
    
    return createSuccessResponse(user, 'User created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])

function createErrorResponse(message: string, status: number) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}