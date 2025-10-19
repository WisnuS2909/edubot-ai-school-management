import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { analyzeTeachingMaterial } from '@/lib/gemini'

// POST analyze teaching material (Guru role)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'GURU') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Access denied. Only teachers can analyze materials.' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const body = await req.json()
    const { rpp, silabus, subject, grade, studentProfile } = body
    
    if (!subject || !grade) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Subject and grade are required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const material = {
      rpp: rpp || undefined,
      silabus: silabus || undefined,
      subject,
      grade,
      studentProfile: studentProfile || undefined
    }
    
    const result = await analyzeTeachingMaterial(material)
    
    return createSuccessResponse(result, 'Material analyzed successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['GURU'])