import { z } from 'zod'

// User validation schemas
export const userCreateSchema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  username: z.string().min(3, 'Username minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['KURIKULUM', 'GURU', 'SISWA']),
  phone: z.string().optional()
})

export const userUpdateSchema = userCreateSchema.partial().omit({ 
  password: true 
}).extend({
  password: z.string().min(6, 'Password minimal 6 karakter').optional()
})

// Siswa validation schemas
export const siswaCreateSchema = z.object({
  idUser: z.number(),
  nisn: z.string().min(8, 'NISN minimal 8 karakter'),
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  noOrtu: z.string().optional(),
  minat: z.string().optional(),
  bakat: z.string().optional(),
  score: z.number().optional()
})

export const siswaUpdateSchema = siswaCreateSchema.partial()

// Guru validation schemas
export const guruCreateSchema = z.object({
  idUser: z.number(),
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  rombel: z.string(),
  mapel: z.string(),
  walikelas: z.boolean().default(false)
})

export const guruUpdateSchema = guruCreateSchema.partial()

// Kelas validation schemas
export const kelasCreateSchema = z.object({
  namaKelas: z.string().min(2, 'Nama kelas minimal 2 karakter'),
  rombel: z.string(),
  idKetuaKelas: z.number().optional()
})

export const kelasUpdateSchema = kelasCreateSchema.partial()

// Mapel validation schemas
export const mapelCreateSchema = z.object({
  namaMapel: z.string().min(2, 'Nama mata pelajaran minimal 2 karakter'),
  rombel: z.string()
})

export const mapelUpdateSchema = mapelCreateSchema.partial()

// Modul validation schemas
export const modulCreateSchema = z.object({
  idKelas: z.number(),
  kategori: z.string(),
  idMapel: z.number(),
  judul: z.string().min(2, 'Judul minimal 2 karakter'),
  materi: z.string().min(10, 'Materi minimal 10 karakter'),
  text: z.string().min(10, 'Text minimal 10 karakter'),
  rangkuman: z.string().optional()
})

export const modulUpdateSchema = modulCreateSchema.partial()

// Nilai validation schemas
export const nilaiCreateSchema = z.object({
  idSiswa: z.number(),
  idMapel: z.number(),
  semester: z.number().min(1).max(6),
  nilaiP: z.number().min(0).max(100),
  nilaiK: z.number().min(0).max(100),
  nilaiUts: z.number().min(0).max(100),
  nilaiUas: z.number().min(0).max(100),
  nilaiTugas: z.number().min(0).max(100),
  nilaiPancasila: z.number().min(0).max(100),
  score: z.number().min(0).max(100)
})

export const nilaiUpdateSchema = nilaiCreateSchema.partial()

// Pagination and query schemas
export const paginationSchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('10'),
  search: z.string().optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc')
})

export type UserCreate = z.infer<typeof userCreateSchema>
export type UserUpdate = z.infer<typeof userUpdateSchema>
export type SiswaCreate = z.infer<typeof siswaCreateSchema>
export type SiswaUpdate = z.infer<typeof siswaUpdateSchema>
export type GuruCreate = z.infer<typeof guruCreateSchema>
export type GuruUpdate = z.infer<typeof guruUpdateSchema>
export type KelasCreate = z.infer<typeof kelasCreateSchema>
export type KelasUpdate = z.infer<typeof kelasUpdateSchema>
export type MapelCreate = z.infer<typeof mapelCreateSchema>
export type MapelUpdate = z.infer<typeof mapelUpdateSchema>
export type ModulCreate = z.infer<typeof modulCreateSchema>
export type ModulUpdate = z.infer<typeof modulUpdateSchema>
export type NilaiCreate = z.infer<typeof nilaiCreateSchema>
export type NilaiUpdate = z.infer<typeof nilaiUpdateSchema>
export type PaginationQuery = z.infer<typeof paginationSchema>