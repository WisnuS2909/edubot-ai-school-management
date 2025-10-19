import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { modulCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all modul (Guru and Kurikulum roles)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    // Build where clause based on role
    let whereClause = {}
    if (req.user!.role === 'GURU') {
      // Guru can only see modules for their assigned classes/subjects
      const guruAssignments = await prisma.pengajar.findMany({
        where: { idGuru: req.user!.id },
        select: { idKelas: true, idMapel: true }
      })
      
      const kelasIds = guruAssignments.map(ga => ga.idKelas)
      const mapelIds = guruAssignments.map(ga => ga.idMapel)
      
      whereClause = {
        OR: [
          { idKelas: { in: kelasIds } },
          { idMapel: { in: mapelIds } }
        ]
      }
    }
    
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
        },
        _count: {
          select: {
            modulTest: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Modul retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM', 'GURU'])

// POST create new modul (Guru role)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = modulCreateSchema.parse(body)
    
    // Verify teacher has access to this class and subject
    if (req.user!.role === 'GURU') {
      const hasAccess = await prisma.pengajar.findFirst({
        where: {
          idGuru: req.user!.id,
          idKelas: validatedData.idKelas,
          idMapel: validatedData.idMapel
        }
      })
      
      if (!hasAccess) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'You do not have permission to create modules for this class/subject' 
        }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        })
      }
    }
    
    const modul = await prisma.modul.create({
      data: validatedData,
      include: {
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
    })
    
    return createSuccessResponse(modul, 'Modul created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['GURU', 'KURIKULUM'])