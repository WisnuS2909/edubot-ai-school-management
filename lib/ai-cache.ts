import { prisma } from './prisma'

// Simple in-memory cache for AI responses
const memoryCache = new Map<string, {
  data: any
  timestamp: number
  ttl: number
}>()

// Cache TTL in milliseconds (5 minutes)
const DEFAULT_TTL = 5 * 60 * 1000

export class AICache {
  static async get(key: string): Promise<any | null> {
    // Check memory cache first
    const memCache = memoryCache.get(key)
    if (memCache && Date.now() - memCache.timestamp < memCache.ttl) {
      return memCache.data
    }
    
    // Remove expired memory cache
    if (memCache) {
      memoryCache.delete(key)
    }
    
    // For persistent caching, we could use database
    // For now, using memory cache only
    return null
  }
  
  static async set(key: string, data: any, ttl: number = DEFAULT_TTL): Promise<void> {
    memoryCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
    
    // Limit cache size
    if (memoryCache.size > 100) {
      // Remove oldest entries
      const entries = Array.from(memoryCache.entries())
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
      entries.slice(0, 20).forEach(([key]) => memoryCache.delete(key))
    }
  }
  
  static generateKey(prefix: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|')
    
    return `${prefix}:${Buffer.from(sortedParams).toString('base64')}`
  }
  
  static clear(): void {
    memoryCache.clear()
  }
  
  // Clean up expired entries
  static cleanup(): void {
    const now = Date.now()
    for (const [key, value] of memoryCache.entries()) {
      if (now - value.timestamp >= value.ttl) {
        memoryCache.delete(key)
      }
    }
  }
}

// Auto cleanup every 10 minutes
setInterval(() => {
  AICache.cleanup()
}, 10 * 60 * 1000)

export default AICache