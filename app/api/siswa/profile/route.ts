import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'

// GET current siswa profile (Siswa role)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'SISWA') {
      return new Response(JSON.stringify({ success: false, error: 'Access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const siswa = await prisma.siswa.findUnique({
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
        kelasAsKetua: {
          select: {
            id: true,
            namaKelas: true,
            rombel: true
          }
        },
        nilai: {
          include: {
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          },
          orderBy: {
            semester: 'desc'
          }
        },
        tugas: {
          include: {
            mapel: {
              select: {
                id: true,
                namaMapel: true
              }
            }
          },
          orderBy: {
            deadline: 'desc'
          }
        },
        achievement: true,
        pribadi: true
      }
    })
    
    if (!siswa) {
      return new Response(JSON.stringify({ success: false, error: 'Profile not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    return createSuccessResponse(siswa, 'Profile retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])