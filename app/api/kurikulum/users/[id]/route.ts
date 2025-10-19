import { NextRequest } from 'next/server'
import { withAuth, AuthenticatedRequest, createSuccessResponse, handleApiError } from '@/lib/api-middleware'
import { prisma } from '@/lib/prisma'
import { userUpdateSchema } from '@/lib/validations'

// GET single user by ID (Kurikulum only)
export const GET = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const userId = parseInt(params.id)
    
    if (isNaN(userId)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid user ID' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nama: true,
        username: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        siswa: {
          select: {
            id: true,
            nisn: true,
            nama: true,
            noOrtu: true,
            minat: true,
            bakat: true,
            score: true
          }
        },
        guru: {
          select: {
            id: true,
            nama: true,
            rombel: true,
            mapel: true,
            walikelas: true
          }
        }
      }
    })
    
    if (!user) {
      return new Response(JSON.stringify({ success: false, error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    return createSuccessResponse(user, 'User retrieved successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])

// PUT update user (Kurikulum only)
export const PUT = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const userId = parseInt(params.id)
    
    if (isNaN(userId)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid user ID' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const body = await req.json()
    const validatedData = userUpdateSchema.parse(body)
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })
    
    if (!existingUser) {
      return new Response(JSON.stringify({ success: false, error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Check if username or email conflict (excluding current user)
    if (validatedData.username || validatedData.email) {
      const conflictUser = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: userId } },
            {
              OR: [
                validatedData.username ? { username: validatedData.username } : {},
                validatedData.email ? { email: validatedData.email } : {}
              ].filter(condition => Object.keys(condition).length > 0)
            }
          ]
        }
      })
      
      if (conflictUser) {
        return new Response(JSON.stringify({ success: false, error: 'Username or email already exists' }), {
          status: 409,
          headers: { 'Content-Type': 'application/json' }
        })
      }
    }
    
    // Hash password if provided
    let updateData = { ...validatedData }
    if (validatedData.password) {
      const bcrypt = require('bcryptjs')
      updateData.password = await bcrypt.hash(validatedData.password, 10)
    }
    
    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        nama: true,
        username: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true
      }
    })
    
    return createSuccessResponse(user, 'User updated successfully')
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])

// DELETE user (Kurikulum only)
export const DELETE = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const userId = parseInt(params.id)
    
    if (isNaN(userId)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid user ID' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })
    
    if (!existingUser) {
      return new Response(JSON.stringify({ success: false, error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Prevent deletion of current admin
    if (userId === req.user!.id) {
      return new Response(JSON.stringify({ success: false, error: 'Cannot delete your own account' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    await prisma.user.delete({
      where: { id: userId }
    })
    
    return new Response(JSON.stringify({ 
      success: true, 
      message: 'User deleted successfully' 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return handleApiError(error)
  }
}, ['KURIKULUM'])