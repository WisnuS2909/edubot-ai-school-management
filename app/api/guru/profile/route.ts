import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'

// GET current guru profile (Guru role)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'GURU') {
      return new Response(JSON.stringify({ success: false, error: 'Access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const guru = await prisma.guru.findUnique({
      where: { idUser: req.user!.id },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            username: true,
            email: true,
            phone: true,
            createdAt: true
          }
        },
        pengajar: {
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
        },
        rpp: {
          include: {
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          }
        },
        bankSoal: {
          include: {
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          }
        },
        silabus: {
          include: {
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
    
    if (!guru) {
      return new Response(JSON.stringify({ success: false, error: 'Profile not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    return createSuccessResponse(guru, 'Profile retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['GURU'])