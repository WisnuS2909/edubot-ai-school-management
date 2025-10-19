import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// Model configuration
const modelConfig = {
  model: 'gemini-2.5-flash-preview-09-2025',
  safetySettings: [
    {
      category: HarmCategory.HARM_CATEGORY_HARASSMENT,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
  ],
}

// Exponential backoff utility
async function exponentialBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error: any) {
      // Don't retry on certain errors
      if (
        error.message?.includes('Invalid argument') ||
        error.message?.includes('Permission denied') ||
        error.message?.includes('Authentication failed') ||
        attempt === maxRetries
      ) {
        throw error
      }

      // Calculate delay with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      
      console.warn(`Gemini API attempt ${attempt + 1} failed, retrying in ${delay}ms:`, error.message)
      
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw new Error('Max retries exceeded')
}

// Schedule optimization for Kurikulum
export async function optimizeSchedule(constraints: {
  teachers: Array<{
    id: number
    name: string
    subjects: string[]
    maxHoursPerDay: number
    availability: Array<{
      day: string
      hours: number[]
    }>
  }>
  classes: Array<{
    id: number
    name: string
    grade: string
  }>
  subjects: Array<{
    id: number
    name: string
    hoursPerWeek: number
  }>
  constraints: {
    maxHoursPerDay: number
    maxHoursPerTeacher: number
    breakTimes: Array<{
      start: string
      end: string
    }>
  }
}) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: modelConfig.model,
      generationConfig: {
        temperature: 0.3,
        topP: 0.8,
        maxOutputTokens: 8192,
      }
    })

    const prompt = `
    Sebagai ahli penjadwalan pendidikan, buatkan jadwal optimal berdasarkan constraint berikut:
    
    DATA GURU:
    ${JSON.stringify(constraints.teachers, null, 2)}
    
    DATA KELAS:
    ${JSON.stringify(constraints.classes, null, 2)}
    
    DATA MATA PELAJARAN:
    ${JSON.stringify(constraints.subjects, null, 2)}
    
    CONSTRAINTS:
    - Jam maksimal per hari: ${constraints.constraints.maxHoursPerDay}
    - Jam maksimal per guru: ${constraints.constraints.maxHoursPerTeacher}
    Waktu istirahat: ${JSON.stringify(constraints.constraints.breakTimes)}
    
    Buat jadwal dalam format JSON dengan struktur:
    {
      "schedule": [
        {
          "day": "Senin",
          "classes": [
            {
              "className": "XII IPA 1",
              "schedule": [
                {
                  "time": "07:00-08:30",
                  "subject": "Matematika",
                  "teacher": "Budi Santoso"
                }
              ]
            }
          ]
        }
      ],
      "optimizationScore": 95,
      "conflicts": [],
      "recommendations": ["Jadwal dioptimalkan untuk mengurangi gap waktu"]
    }
    
    Pastikan:
    1. Tidak ada konflik guru/jam
    2. Distribusi mata pelajaran merata
    3. Waktu istirahat dipenuhi
    4. Semua constraint terpenuhi
    `

    const result = await exponentialBackoff(async () => {
      const response = await model.generateContent(prompt)
      return response.response.text()
    })

    // Parse JSON response
    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
    }

    return {
      schedule: [],
      optimizationScore: 0,
      conflicts: ['Failed to parse AI response'],
      recommendations: ['Please try again'],
      rawResponse: result
    }
  } catch (error) {
    console.error('Schedule optimization error:', error)
    throw new Error('Failed to optimize schedule. Please try again.')
  }
}

// Teaching material analysis for Guru
export async function analyzeTeachingMaterial(material: {
  rpp?: string
  silabus?: string
  subject: string
  grade: string
  studentProfile?: string
}) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: modelConfig.model,
      generationConfig: {
        temperature: 0.4,
        topP: 0.8,
        maxOutputTokens: 6144,
      }
    })

    const prompt = `
    Sebagai ahli pendidikan, analisis materi mengajar berikut:
    
    MATA PELAJARAN: ${material.subject}
    KELAS: ${material.grade}
    
    RPP:
    ${material.rpp || 'Tidak tersedia'}
    
    SILABUS:
    ${material.silabus || 'Tidak tersedia'}
    
    PROFIL SISWA:
    ${material.studentProfile || 'Tidak tersedia'}
    
    Buat analisis dalam format JSON:
    {
      "summary": "Ringkasan materi pembelajaran",
      "teachingRecommendations": [
        "Rekomendasi gaya mengajar 1",
        "Rekomendasi gaya mengajar 2"
      ],
      "learningObjectives": [
        "Tujuan pembelajaran 1",
        "Tujuan pembelajaran 2"
      ],
      "keyPoints": [
        "Poin penting 1",
        "Poin penting 2"
      ],
      "assessmentMethods": [
        "Metode penilaian 1",
        "Metode penilaian 2"
      ],
      "estimatedDuration": "45 menit",
      "difficultyLevel": "Sedang"
    }
    
    Fokus pada:
    1. Ringkasan yang mudah dipahami siswa
    2. Rekomendasi gaya mengajar yang efektif
    3. Tujuan pembelajaran yang jelas
    4. Metode penilaian yang sesuai
    `

    const result = await exponentialBackoff(async () => {
      const response = await model.generateContent(prompt)
      return response.response.text()
    })

    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
    }

    return {
      summary: result.substring(0, 500) + '...',
      teachingRecommendations: ['Analisis terbatas, silakan lengkapi data'],
      learningObjectives: ['Tujuan pembelajaran perlu didefinisikan'],
      keyPoints: ['Poin penting perlu diidentifikasi'],
      assessmentMethods: ['Metode penilaian perlu ditentukan'],
      estimatedDuration: '45 menit',
      difficultyLevel: 'Sedang',
      rawResponse: result
    }
  } catch (error) {
    console.error('Teaching material analysis error:', error)
    throw new Error('Failed to analyze teaching material. Please try again.')
  }
}

// EduChat for Siswa
export async function educhat(query: {
  message: string
  context?: {
    subject?: string
    grade?: string
    previousMessages?: Array<{
      role: 'user' | 'assistant'
      content: string
    }>
  }
}) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: modelConfig.model,
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 4096,
      }
    })

    let conversationHistory = ''
    if (query.context?.previousMessages) {
      conversationHistory = query.context.previousMessages
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n')
    }

    const prompt = `
    Kamu adalah EduChat, asisten AI pendidikan yang ramah dan membantu siswa dalam belajar.
    
    KONTEKS:
    - ${query.context?.subject ? `Mata Pelajaran: ${query.context.subject}` : ''}
    - ${query.context?.grade ? `Kelas: ${query.context.grade}` : ''}
    
    RIWAYAT PERCAKAPAN:
    ${conversationHistory}
    
    PERTANYAAN SISWA:
    ${query.message}
    
    Respon dalam format JSON:
    {
      "answer": "Jawaban yang jelas dan mudah dipahami",
      "explanation": "Penjelasan mendalam tentang konsep",
      "examples": [
        "Contoh 1 untuk memahami konsep",
        "Contoh 2 jika relevan"
      ],
      "learningPath": [
        "Langkah 1 untuk mempelajari lebih lanjut",
        "Langkah 2 untuk pemahaman lebih baik"
      ],
      "relatedTopics": [
        "Topik terkait 1",
        "Topik terkait 2"
      ],
      "confidence": 0.95,
      "followUpQuestions": [
        "Pertanyaan lanjutan 1",
        "Pertanyaan lanjutan 2"
      ]
    }
    
    Panduan:
    1. Gunakan bahasa yang sesuai dengan tingkatan siswa
    2. Berikan contoh yang relevan dan mudah dipahami
    3. Sertakan rekomendasi learning path
    4. Jika tidak tahu jawabannya, saranakan untuk bertanya pada guru
    5. Pastikan jawaban edukatif dan memotivasi belajar
    `

    const result = await exponentialBackoff(async () => {
      const response = await model.generateContent(prompt)
      return response.response.text()
    })

    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
    }

    return {
      answer: result.substring(0, 1000) + '...',
      explanation: 'Mohon maaf, saya kesulitan memproses pertanyaan ini. Silakan coba lagi atau tanyakan pada guru.',
      examples: [],
      learningPath: ['Diskusikan dengan guru untuk pemahaman lebih baik'],
      relatedTopics: [],
      confidence: 0.3,
      followUpQuestions: ['Ada yang bisa saya bantu lainnya?'],
      rawResponse: result
    }
  } catch (error) {
    console.error('EduChat error:', error)
    throw new Error('Sorry, I\'m having trouble processing your request right now. Please try again.')
  }
}

export default {
  optimizeSchedule,
  analyzeTeachingMaterial,
  educhat,
}