import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { educhat } from '@/lib/gemini'
import { AICache } from '@/lib/ai-cache'
import { prisma } from '@/lib/prisma'

// POST EduChat interaction (Siswa role)
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    if (req.user!.role !== 'SISWA') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Access denied. EduChat is only available for students.' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const body = await req.json()
    const { message, context } = body
    
    if (!message || message.trim().length === 0) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Message is required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Get student's class and grade information for context
    const siswa = await prisma.siswa.findUnique({
      where: { idUser: req.user!.id },
      include: {
        kelasAsKetua: {
          select: {
            namaKelas: true,
            rombel: true
          }
        }
      }
    })
    
    const enhancedContext = {
      ...context,
      grade: siswa?.kelasAsKetua?.rombel || context?.grade,
      previousMessages: context?.previousMessages || []
    }
    
    const query = {
      message,
      context: enhancedContext
    }
    
    // Check cache first
    const cacheKey = AICache.generateKey('educhat', {
      message: message.substring(0, 100), // Use first 100 chars for cache key
      context: {
        subject: enhancedContext.subject,
        grade: enhancedContext.grade
      }
    })
    
    const cachedResult = await AICache.get(cacheKey)
    if (cachedResult) {
      // Save cached interaction to database
      await prisma.chatAI.create({
        data: {
          idUser: req.user!.id,
          idRuangAi: 0,
          type: 'EDUCHAT',
          chat: JSON.stringify({
            message,
            response: cachedResult,
            timestamp: new Date().toISOString(),
            cached: true
          })
        }
      })
      
      return createSuccessResponse(cachedResult, 'Chat response generated successfully (cached)')
    }
    
    const result = await educhat(query)
    
    // Cache the result for 10 minutes
    await AICache.set(cacheKey, result, 10 * 60 * 1000)
    
    // Save chat interaction to database
    await prisma.chatAI.create({
      data: {
        idUser: req.user!.id,
        idRuangAi: 0, // Default room, can be enhanced later
        type: 'EDUCHAT',
        chat: JSON.stringify({
          message,
          response: result,
          timestamp: new Date().toISOString()
        })
      }
    })
    
    return createSuccessResponse(result, 'Chat response generated successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])

// GET chat history (Siswa role)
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
    
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')
    
    const chats = await prisma.chatAI.findMany({
      where: {
        idUser: req.user!.id,
        type: 'EDUCHAT'
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        chat: true,
        createdAt: true
      }
    })
    
    const total = await prisma.chatAI.count({
      where: {
        idUser: req.user!.id,
        type: 'EDUCHAT'
      }
    })
    
    return createSuccessResponse({
      chats: chats.map(chat => ({
        id: chat.id,
        ...JSON.parse(chat.chat),
        createdAt: chat.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, 'Chat history retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['SISWA'])