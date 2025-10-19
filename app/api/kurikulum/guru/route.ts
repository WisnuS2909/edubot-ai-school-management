import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { guruCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all guru (Kurikulum only)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    const result = await createPaginationResponse(
      { name: 'guru' },
      query,
      {},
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
        pengajar: {
          include: {
            kelas: {
              select: {
                id: true,
                namaKelas: true
              }
            },
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          }
        }
      }
    )
    
    return createSuccessPaginationResponse(result, 'Guru retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])

// POST create new guru (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = guruCreateSchema.parse(body)
    
    const guru = await prisma.guru.create({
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
        pengajar: {
          include: {
            kelas: {
              select: {
                id: true,
                namaKelas: true
              }
            },
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          }
        }
      }
    })
    
    return createSuccessResponse(guru, 'Guru created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])