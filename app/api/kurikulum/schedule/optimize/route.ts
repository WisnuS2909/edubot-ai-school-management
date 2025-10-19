import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { optimizeSchedule } from '@/lib/gemini'
import { prisma } from '@/lib/prisma'

// POST optimize schedule (Kurikulum only)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json()
    
    // Get teachers data
    const teachers = await prisma.guru.findMany({
      include: {
        user: {
          select: {
            nama: true
          }
        },
        pengajar: {
          include: {
            mapel: {
              select: {
                namaMapel: true
              }
            }
          }
        }
      }
    })
    
    // Get classes data
    const classes = await prisma.kelas.findMany({
      select: {
        id: true,
        namaKelas: true,
        rombel: true
      }
    })
    
    // Get subjects data
    const subjects = await prisma.mapel.findMany({
      select: {
        id: true,
        namaMapel: true
      }
    })
    
    // Transform data for AI processing
    const transformedTeachers = teachers.map(teacher => ({
      id: teacher.id,
      name: teacher.nama,
      subjects: [...new Set(teacher.pengajar.map(p => p.mapel.namaMapel))],
      maxHoursPerDay: 6, // Default max hours
      availability: [
        { day: 'Senin', hours: [1, 2, 3, 4, 5, 6] },
        { day: 'Selasa', hours: [1, 2, 3, 4, 5, 6] },
        { day: 'Rabu', hours: [1, 2, 3, 4, 5, 6] },
        { day: 'Kamis', hours: [1, 2, 3, 4, 5, 6] },
        { day: 'Jumat', hours: [1, 2, 3, 4, 5, 6] }
      ]
    }))
    
    const constraints = {
      teachers: transformedTeachers,
      classes: classes.map(kelas => ({
        id: kelas.id,
        name: kelas.namaKelas,
        grade: kelas.rombel
      })),
      subjects: subjects.map(mapel => ({
        id: mapel.id,
        name: mapel.namaMapel,
        hoursPerWeek: 4 // Default hours per week
      })),
      constraints: body.constraints || {
        maxHoursPerDay: 8,
        maxHoursPerTeacher: 24,
        breakTimes: [
          { start: '10:00', end: '10:15' },
          { start: '12:00', end: '13:00' }
        ]
      }
    }
    
    const result = await optimizeSchedule(constraints)
    
    return createSuccessResponse(result, 'Schedule optimized successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])