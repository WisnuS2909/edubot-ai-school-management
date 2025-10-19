import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { kelasCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all kelas (Kurikulum and Guru roles)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    // For Guru role, only show their assigned classes
    let whereClause = {}
    if (req.user!.role === 'GURU') {
      const guruKelas = await prisma.pengajar.findMany({
        where: { idGuru: req.user!.id },
        select: { idKelas: true }
      })
      
      const kelasIds = guruKelas.map(pk => pk.idKelas)
      whereClause = { id: { in: kelasIds } }
    }
    
    const result = await createPaginationResponse(
      { name: 'kelas' },
      query,
      whereClause,
      {
        ketuaKelas: {
          select: {
            id: true,
            nama: true,
            nisn: true
          }
        },
        pengajar: {
          include: {
            guru: {
              select: {
                id: true,
                nama: true
              }
            },
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          }
        },
        _count: {
          select: {
            pengajar: true,
            modul: true
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Kelas retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM', 'GURU'])

// POST create new kelas (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = kelasCreateSchema.parse(body)
    
    const kelas = await prisma.kelas.create({
      data: validatedData,
      include: {
        ketuaKelas: {
          select: {
            id: true,
            nama: true,
            nisn: true
          }
        }
      }
    })
    
    return createSuccessResponse(kelas, 'Kelas created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])