import { prisma } from './prisma'
import { PaginationQuery } from './validations'

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export async function createPaginationResponse<T>(
  model: any,
  query: PaginationQuery,
  where: any = {},
  include: any = {},
  orderBy: any = { createdAt: 'desc' }
): Promise<PaginatedResponse<T>> {
  const { page, limit, search, sort, order } = query
  
  // Build where clause with search functionality
  let searchWhere = where
  if (search && model.name) {
    // Add search conditions based on model fields
    if (model.name === 'user') {
      searchWhere = {
        ...where,
        OR: [
          { nama: { contains: search } },
          { username: { contains: search } },
          { email: { contains: search } }
        ]
      }
    } else if (model.name === 'siswa') {
      searchWhere = {
        ...where,
        OR: [
          { nama: { contains: search } },
          { nisn: { contains: search } }
        ],
        user: search ? {
          OR: [
            { nama: { contains: search } },
            { username: { contains: search } }
          ]
        } : undefined
      }
    } else if (model.name === 'guru') {
      searchWhere = {
        ...where,
        OR: [
          { nama: { contains: search } },
          { rombel: { contains: search } },
          { mapel: { contains: search } }
        ]
      }
    } else if (model.name === 'kelas') {
      searchWhere = {
        ...where,
        OR: [
          { namaKelas: { contains: search } },
          { rombel: { contains: search } }
        ]
      }
    } else if (model.name === 'mapel') {
      searchWhere = {
        ...where,
        OR: [
          { namaMapel: { contains: search } },
          { rombel: { contains: search } }
        ]
      }
    }
  }
  
  // Build order by clause
  let orderByClause = orderBy
  if (sort) {
    const sortField = getSortField(model.name, sort)
    if (sortField) {
      orderByClause = { [sortField]: order }
    }
  }
  
  // Get total count
  const total = await prisma[model.name].count({
    where: searchWhere
  })
  
  // Calculate pagination
  const totalPages = Math.ceil(total / limit)
  const skip = (page - 1) * limit
  
  // Get data
  const data = await prisma[model.name].findMany({
    where: searchWhere,
    include,
    orderBy: orderByClause,
    skip,
    take: limit
  })
  
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  }
}

function getSortField(modelName: string, sort: string): string | null {
  const sortFields: Record<string, Record<string, string>> = {
    user: {
      nama: 'nama',
      username: 'username',
      email: 'email',
      role: 'role',
      createdAt: 'createdAt'
    },
    siswa: {
      nama: 'nama',
      nisn: 'nisn',
      score: 'score',
      createdAt: 'createdAt'
    },
    guru: {
      nama: 'nama',
      rombel: 'rombel',
      mapel: 'mapel',
      createdAt: 'createdAt'
    },
    kelas: {
      namaKelas: 'namaKelas',
      rombel: 'rombel',
      createdAt: 'createdAt'
    },
    mapel: {
      namaMapel: 'namaMapel',
      rombel: 'rombel',
      createdAt: 'createdAt'
    }
  }
  
  return sortFields[modelName]?.[sort] || null
}

export function createSuccessPaginationResponse<T>(
  result: PaginatedResponse<T>,
  message?: string
) {
  return {
    success: true,
    message,
    ...result
  }
}