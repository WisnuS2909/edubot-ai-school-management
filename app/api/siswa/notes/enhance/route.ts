import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'

const notesEnhanceSchema = z.object({
  content: z.string().min(10, 'Catatan minimal 10 karakter'),
  subject: z.string().optional(),
  topic: z.string().optional()
})

// POST enhance notes with AI (Siswa role)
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
    const validatedData = notesEnhanceSchema.parse(body)
    
    const enhancedNotes = await enhanceNotes(validatedData)
    
    return createSuccessResponse(enhancedNotes, 'Notes enhanced successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])

async function enhanceNotes(notes: {
  content: string
  subject?: string
  topic?: string
}) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash-preview-09-2025',
      generationConfig: {
        temperature: 0.3,
        topP: 0.8,
        maxOutputTokens: 4096,
      }
    })

    const prompt = `
    Sebagai ahli pendidikan, perbaiki dan tingkatkan kualitas catatan siswa berikut:
    
    MATA PELAJARAN: ${notes.subject || 'Tidak spesifik'}
    TOPIK: ${notes.topic || 'Tidak spesifik'}
    
    CATATAN ASLI SISWA:
    ${notes.content}
    
    Buat peningkatan dalam format JSON:
    {
      "enhancedContent": "Catatan yang diperbaiki dengan struktur yang lebih baik",
      "structure": {
        "mainPoints": [
          "Poin utama 1",
          "Poin utama 2"
        ],
        "keyConcepts": [
          "Konsep kunci 1",
          "Konsep kunci 2"
        ],
        "examples": [
          "Contoh relevan 1",
          "Contoh relevan 2"
        ]
      },
      "improvements": [
        "Perbaikan struktur 1",
        "Perbaikan tata bahasa 2"
      ],
      "summary": "Ringkasan singkat dari catatan",
      "studyTips": [
        "Tips belajar 1",
        "Tips belajar 2"
      ],
      "confidenceScore": 0.95
    }
    
    Panduan:
    1. Perbaiki tata bahasa dan ejaan
    2. Strukturkan informasi secara logis
    3. Tambahkan contoh yang relevan
    4. Buat ringkasan yang jelas
    5. Berikan tips untuk belajar lebih efektif
    6. Pertahankan konten asli, hanya tingkatkan kualitasnya
    `

    const response = await model.generateContent(prompt)
    const result = response.response.text()

    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
    }

    // Fallback response if JSON parsing fails
    return {
      enhancedContent: result.substring(0, 2000),
      structure: {
        mainPoints: ['Catatan perlu diperbaiki strukturnya'],
        keyConcepts: ['Konsep kunci perlu diidentifikasi'],
        examples: ['Tambahkan contoh untuk pemahaman lebih baik']
      },
      improvements: ['Perbaiki tata bahasa', 'Tambahkan struktur yang jelas'],
      summary: 'Ringkasan akan dibuat setelah catatan diperbaiki',
      studyTips: ['Belajar secara teratur', 'Praktikkan dengan contoh'],
      confidenceScore: 0.6,
      rawResponse: result
    }
  } catch (error) {
    console.error('Notes enhancement error:', error)
    throw new Error('Failed to enhance notes. Please try again.')
  }
}