import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { nilaiCreateSchema, paginationSchema } from '@/lib/validations'
import { createPaginationResponse, createSuccessPaginationResponse } from '@/lib/api-utils'

// GET all nilai (Kurikulum and Guru roles)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const query = paginationSchema.parse(Object.fromEntries(searchParams))
    
    // Build where clause based on role
    let whereClause = {}
    if (req.user!.role === 'GURU') {
      // Guru can only see grades for their assigned subjects
      const guruSubjects = await prisma.pengajar.findMany({
        where: { idGuru: req.user!.id },
        select: { idMapel: true }
      })
      
      const mapelIds = guruSubjects.map(gs => gs.idMapel)
      whereClause = { idMapel: { in: mapelIds } }
    }
    
    const result = await createPaginationResponse(
      { name: 'nilai' },
      query,
      whereClause,
      {
        siswa: {
          select: {
            id: true,
            nama: true,
            nisn: true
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
    
    return createSuccessPaginationResponse(result, 'Nilai retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM', 'GURU'])

// POST create new nilai (Guru and Kurikulum roles)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    const validatedData = nilaiCreateSchema.parse(body)
    
    // Verify teacher has permission for this subject
    if (req.user!.role === 'GURU') {
      const hasPermission = await prisma.pengajar.findFirst({
        where: {
          idGuru: req.user!.id,
          idMapel: validatedData.idMapel
        }
      })
      
      if (!hasPermission) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'You do not have permission to add grades for this subject' 
        }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        })
      }
    }
    
    // Check if grade already exists for this student, subject, and semester
    const existingNilai = await prisma.nilai.findUnique({
      where: {
        idSiswa_idMapel_semester: {
          idSiswa: validatedData.idSiswa,
          idMapel: validatedData.idMapel,
          semester: validatedData.semester
        }
      }
    })
    
    if (existingNilai) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Grade already exists for this student, subject, and semester' 
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const nilai = await prisma.nilai.create({
      data: validatedData,
      include: {
        siswa: {
          select: {
            id: true,
            nama: true,
            nisn: true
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
    
    return createSuccessResponse(nilai, 'Nilai created successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['GURU', 'KURIKULUM'])