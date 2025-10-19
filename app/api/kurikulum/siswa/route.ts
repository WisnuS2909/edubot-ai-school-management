import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { siswaCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all siswa (Kurikulum and Guru roles)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    // For Guru role, only show their assigned students
    let whereClause = {}
    if (req.user!.role === 'GURU') {
      // Find classes taught by this guru
      const guruKelas = await prisma.pengajar.findMany({
        where: { idGuru: req.user!.id },
        select: { idKelas: true }
      })
      
      const kelasIds = guruKelas.map(pk => pk.idKelas)
      
      whereClause = {
        kelasAsKetua: {
          id: { in: kelasIds }
        }
      }
    }
    
    const result = await createPaginationResponse(
      { name: 'siswa' },
      query,
      whereClause,
      {
        user: {
          select: {
            id: true,
            nama: true,
            username: true,
            email: true,
            phone: true
          }
        },
        kelasAsKetua: {
          select: {
            id: true,
            namaKelas: true,
            rombel: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Siswa retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM', 'GURU'])

// POST create new siswa (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = siswaCreateSchema.parse(body)
    
    // Check if NISN already exists
    const existingSiswa = await prisma.siswa.findUnique({
      where: { nisn: validatedData.nisn }
    })
    
    if (existingSiswa) {
      return new Response(JSON.stringify({ success: false, error: 'NISN already exists' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const siswa = await prisma.siswa.create({
      data: validatedData,
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            username: true,
            email: true,
            phone: true
          }
        },
        kelasAsKetua: {
          select: {
            id: true,
            namaKelas: true,
            rombel: true
          }
        }
      }
    })
    
    return createSuccessResponse(siswa, 'Siswa created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])