import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { mapelCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all mapel (Kurikulum, Guru, and Siswa roles)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    const result = await createPaginationResponse(
      { name: 'mapel' },
      query,
      {},
      {
        _count: {
          select: {
            pengajar: true,
            modul: true,
            nilai: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Mapel retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM', 'GURU', 'SISWA'])

// POST create new mapel (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = mapelCreateSchema.parse(body)
    
    const mapel = await prisma.mapel.create({
      data: validatedData,
      include: {
        _count: {
          select: {
            pengajar: true,
            modul: true,
            nilai: true
          }
        }
      }
    })
    
    return createSuccessResponse(mapel, 'Mapel created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])