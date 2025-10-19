import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const talentAnalysisSchema = z.object({
  interests: z.array(z.string()).min(1, 'Setidaknya pilih 1 minat'),
  personalityTraits: z.array(z.string()).min(1, 'Setidaknya pilih 1 sifat'),
  learningStyle: z.enum(['Visual', 'Auditory', 'Kinestetik', 'Campuran']),
  stressLevel: z.enum(['Rendah', 'Sedang', 'Tinggi']),
  academicPerformance: z.enum('Baik Cukup Kurang'.split(' ')),
  careerAspirations: z.array(z.string()).optional(),
  extracurricularActivities: z.array(z.string()).optional()
})

// POST create talent analysis (Siswa role)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'SISWA') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Access denied' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const body = await req.json()
    const validatedData = talentAnalysisSchema.parse(body)
    
    // Get student's academic data
    const siswa = await prisma.siswa.findUnique({
      where: { idUser: req.user!.id },
      include: {
        nilai: {
          include: {
            mapel: {
              select: {
                namaMapel: true
              }
            }
          }
        },
        achievement: true
      }
    })
    
    if (!siswa) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Student profile not found' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Analyze data and generate report
    const analysis = await generateTalentAnalysis(validatedData, siswa)
    
    // Save analysis to database
    await prisma.pribadi.upsert({
      where: { idSiswa: siswa.id },
      update: {
        minat: validatedData.interests.join(', '),
        bakat: analysis.detectedTalents.join(', '),
        keterangan: JSON.stringify(analysis)
      },
      create: {
        idSiswa: siswa.id,
        minat: validatedData.interests.join(', '),
        bakat: analysis.detectedTalents.join(', '),
        keterangan: JSON.stringify(analysis)
      }
    })
    
    return createSuccessResponse(analysis, 'Talent analysis completed successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])

// GET talent analysis results (Siswa role)
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'SISWA') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Access denied' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const siswa = await prisma.siswa.findUnique({
      where: { idUser: req.user!.id },
      include: {
        pribadi: true
      }
    })
    
    if (!siswa) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Student profile not found' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    if (!siswa.pribadi) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'No talent analysis found. Please complete the talent analysis questionnaire first.' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    try {
      const analysis = JSON.parse(siswa.pribadi.keterangan || '{}')
      
      return createSuccessResponse({
        interests: siswa.pribadi.minat?.split(', ') || [],
        detectedTalents: siswa.pribadi.bakat?.split(', ') || [],
        detailedAnalysis: analysis
      }, 'Talent analysis retrieved successfully')
    } catch (parseError) {
      return createSuccessResponse({
        interests: siswa.pribadi.minat?.split(', ') || [],
        detectedTalents: siswa.pribadi.bakat?.split(', ') || [],
        detailedAnalysis: null
      }, 'Talent analysis retrieved successfully')
    }
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])

async function generateTalentAnalysis(questionnaire: any, studentData: any) {
  // Calculate average scores
  const nilaiScores = studentData.nilai.map((n: any) => n.score || 0)
  const averageScore = nilaiScores.length > 0 
    ? nilaiScores.reduce((a: number, b: number) => a + b, 0) / nilaiScores.length 
    : 0
  
  // Analyze interests and detect talents
  const talentMapping: Record<string, string[]> = {
    'Teknologi': ['Programming', 'System Analysis', 'Data Science'],
    'Matematika': ['Logical Thinking', 'Problem Solving', 'Analytical Skills'],
    'Sains': ['Research', 'Experimental Design', 'Critical Thinking'],
    'Seni': ['Creativity', 'Design Thinking', 'Visual Communication'],
    'Olahraga': ['Leadership', 'Teamwork', 'Strategic Thinking'],
    'Bahasa': ['Communication', 'Writing', 'Public Speaking'],
    'Musik': ['Creativity', 'Pattern Recognition', 'Discipline'],
    'Sosial': ['Empathy', 'Leadership', 'Communication']
  }
  
  const detectedTalents: string[] = []
  questionnaire.interests.forEach((interest: string) => {
    if (talentMapping[interest]) {
      detectedTalents.push(...talentMapping[interest])
    }
  })
  
  // Remove duplicates
  const uniqueTalents = [...new Set(detectedTalents)]
  
  // Career recommendations based on interests and talents
  const careerRecommendations: Record<string, string[]> = {
    'Teknologi': ['Software Engineer', 'Data Scientist', 'IT Consultant', 'System Analyst'],
    'Matematika': ['Actuary', 'Data Analyst', 'Financial Analyst', 'Researcher'],
    'Sains': ['Research Scientist', 'Laboratory Technician', 'Environmental Scientist'],
    'Seni': ['Graphic Designer', 'UX/UI Designer', 'Artist', 'Creative Director'],
    'Olahraga': ['Athletic Coach', 'Sports Manager', 'Fitness Trainer'],
    'Bahasa': ['Content Writer', 'Journalist', 'Translator', 'Editor'],
    'Musik': ['Music Producer', 'Composer', 'Sound Engineer'],
    'Sosial': ['Counselor', 'Social Worker', 'HR Manager', 'Teacher']
  }
  
  const recommendedCareers: string[] = []
  questionnaire.interests.forEach((interest: string) => {
    if (careerRecommendations[interest]) {
      recommendedCareers.push(...careerRecommendations[interest])
    }
  })
  
  const uniqueCareers = [...new Set(recommendedCareers)].slice(0, 5)
  
  return {
    detectedTalents: uniqueTalents,
    cognitiveProfile: {
      logicalThinking: questionnaire.interests.includes('Matematika') ? 85 : 70,
      creativity: questionnaire.interests.includes('Seni') || questionnaire.interests.includes('Musik') ? 85 : 65,
      analyticalSkills: questionnaire.interests.includes('Sains') || questionnaire.interests.includes('Matematika') ? 80 : 70,
      communication: questionnaire.interests.includes('Bahasa') || questionnaire.interests.includes('Sosial') ? 85 : 70
    },
    learningStyle: questionnaire.learningStyle,
    stressLevel: questionnaire.stressLevel,
    academicPerformance: {
      average: averageScore,
      trend: averageScore >= 80 ? 'Improving' : averageScore >= 70 ? 'Stable' : 'Needs Improvement'
    },
    strengthsAndWeaknesses: {
      strengths: uniqueTalents.slice(0, 3),
      weaknesses: generateWeaknesses(questionnaire)
    },
    careerRecommendations: uniqueCareers,
    recommendations: generateRecommendations(questionnaire, averageScore),
    personalityProfile: analyzePersonality(questionnaire.personalityTraits)
  }
}

function generateWeaknesses(questionnaire: any): string[] {
  const weaknesses: string[] = []
  
  if (questionnaire.stressLevel === 'Tinggi') {
    weaknesses.push('Stress Management')
  }
  
  if (!questionnaire.interests.includes('Sosial')) {
    weaknesses.push('Social Skills')
  }
  
  if (questionnaire.learningStyle === 'Visual') {
    weaknesses.push('Auditory Learning')
  } else if (questionnaire.learningStyle === 'Auditory') {
    weaknesses.push('Visual Learning')
  }
  
  return weaknesses.slice(0, 2)
}

function generateRecommendations(questionnaire: any, averageScore: number): string[] {
  const recommendations: string[] = []
  
  if (averageScore < 70) {
    recommendations.push('Fokus pada peningkatan akademik dengan bimbingan belajar')
  }
  
  if (questionnaire.stressLevel === 'Tinggi') {
    recommendations.push('Ikuti program manajemen stres dan relaksasi')
  }
  
  recommendations.push('Ikuti ekstrakurikuler yang sesuai dengan minat dan bakat')
  recommendations.push('Diskusikan rencana karir dengan guru Bimbingan Konseling')
  
  return recommendations
}

function analyzePersonality(traits: string[]): any {
  const personalityTypes: Record<string, any> = {
    'Analitis': { description: 'Logical, detail-oriented, systematic' },
    'Kreatif': { description: 'Imaginative, innovative, artistic' },
    'Ekstrovert': { description: 'Outgoing, social, energetic' },
    'Introvert': { description: 'Reflective, thoughtful, reserved' },
    'Pemimpin': { description: 'Decisive, confident, motivating' }
  }
  
  const detectedTraits = traits.filter(trait => personalityTypes[trait])
  
  return {
    primaryTraits: detectedTraits,
    overallProfile: detectedTraits.length > 0 ? 'Well-balanced personality' : 'Personality assessment needed'
  }
}