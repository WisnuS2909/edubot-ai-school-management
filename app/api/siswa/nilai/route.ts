import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET current siswa's grades (Siswa role)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'SISWA') {
      return new Response(JSON.stringify({ success: false, error: 'Access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    // Get student ID
    const siswa = await prisma.siswa.findUnique({
      where: { idUser: req.user!.id },
      select: { id: true }
    })
    
    if (!siswa) {
      return new Response(JSON.stringify({ success: false, error: 'Student profile not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const whereClause = { idSiswa: siswa.id }
    
    const result = await createPaginationResponse(
      { name: 'nilai' },
      query,
      whereClause,
      {
        mapel: {
          select: {
            id: true,
            namaMapel: true
          }
        }
      },
      { semester: 'desc', idMapel: 'asc' }
    )
    
    return createSuccessPaginationResponse(result, 'Grades retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])