import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET modul for siswa (Siswa role - can only see their own class modules)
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
    
    // Get student's class
    const siswa = await prisma.siswa.findUnique({
      where: { idUser: req.user!.id },
      include: { kelasAsKetua: true }
    })
    
    if (!siswa) {
      return new Response(JSON.stringify({ success: false, error: 'Student profile not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const whereClause = siswa.kelasAsKetua ? { idKelas: siswa.kelasAsKetua.id } : {}
    
    const result = await createPaginationResponse(
      { name: 'modul' },
      query,
      whereClause,
      {
        kelas: {
          select: {
            id: true,
            namaKelas: true,
            rombel: true
          }
        },
        mapel: {
          select: {
            id: true,
            namaMapel: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Modul retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])