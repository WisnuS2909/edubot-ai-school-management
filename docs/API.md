# EduBot API Documentation

## Overview

EduBot provides RESTful API endpoints for managing school data with role-based access control. All API endpoints require authentication via NextAuth.js sessions.

## Base URL
```
http://localhost:3000/api
```

## Authentication
All API endpoints require authentication. The user session is automatically validated using NextAuth.js.

## Role-Based Access Control

### User Roles
- **KURIKULUM**: Full administrative access
- **GURU**: Limited access to assigned classes and subjects
- **SISWA**: Read-only access to personal data

### Response Format
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

Error response format:
```json
{
  "success": false,
  "error": "Error message"
}
```

### Pagination
List endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `search`: Search term
- `sort`: Sort field
- `order`: Sort order (asc/desc, default: desc)

Example: `/api/kurikulum/users?page=1&limit=10&search=john&sort=nama&order=asc`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - NextAuth authentication
- `POST /api/auth/signout` - Sign out

### Users (KURIKULUM only)
- `GET /api/kurikulum/users` - List all users
- `POST /api/kurikulum/users` - Create new user
- `GET /api/kurikulum/users/[id]` - Get user by ID
- `PUT /api/kurikulum/users/[id]` - Update user
- `DELETE /api/kurikulum/users/[id]` - Delete user

### Siswa (Students)
- `GET /api/kurikulum/siswa` - List all students (KURIKULUM, GURU)
- `POST /api/kurikulum/siswa` - Create new student (KURIKULUM)
- `GET /api/siswa/profile` - Get current student profile (SISWA)

### Guru (Teachers)
- `GET /api/kurikulum/guru` - List all teachers (KURIKULUM)
- `POST /api/kurikulum/guru` - Create new teacher (KURIKULUM)
- `GET /api/guru/profile` - Get current teacher profile (GURU)

### Kelas (Classes)
- `GET /api/kurikulum/kelas` - List all classes (KURIKULUM, GURU)
- `POST /api/kurikulum/kelas` - Create new class (KURIKULUM)

### Mapel (Subjects)
- `GET /api/kurikulum/mapel` - List all subjects (All roles)
- `POST /api/kurikulum/mapel` - Create new subject (KURIKULUM)

### Modul (Learning Materials)
- `GET /api/guru/modul` - List modules (GURU, KURIKULUM)
- `POST /api/guru/modul` - Create new module (GURU, KURIKULUM)
- `GET /api/siswa/modul` - List student's modules (SISWA)

### Nilai (Grades)
- `GET /api/kurikulum/nilai` - List all grades (KURIKULUM, GURU)
- `POST /api/kurikulum/nilai` - Create new grade (GURU, KURIKULUM)
- `GET /api/siswa/nilai` - Get student's grades (SISWA)

## Data Models

### User
```json
{
  "id": 1,
  "nama": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "role": "KURIKULUM|GURU|SISWA",
  "phone": "+628123456789",
  "createdAt": "2025-10-19T07:30:00.000Z"
}
```

### Siswa
```json
{
  "id": 1,
  "idUser": 1,
  "nisn": "0034567890",
  "nama": "Ahmad Rizki",
  "noOrtu": "+6281122334455",
  "minat": "Teknologi, Matematika",
  "bakat": "Logika, Problem Solving",
  "score": 85
}
```

### Guru
```json
{
  "id": 1,
  "idUser": 2,
  "nama": "Budi Santoso, S.Pd",
  "rombel": "XII-1",
  "mapel": "Matematika",
  "walikelas": true
}
```

### Kelas
```json
{
  "id": 1,
  "namaKelas": "XII IPA 1",
  "rombel": "IPA",
  "idKetuaKelas": 1
}
```

### Mapel
```json
{
  "id": 1,
  "namaMapel": "Matematika",
  "rombel": "XII"
}
```

### Modul
```json
{
  "id": 1,
  "idKelas": 1,
  "kategori": "Pelajaran",
  "idMapel": 1,
  "judul": "Turunan Fungsi",
  "materi": "Konsep dasar turunan dan aplikasinya",
  "text": "Turunan adalah ukuran bagaimana...",
  "rangkuman": "Pemahaman konsep turunan...",
  "tglPembuat": "2025-10-19T07:30:00.000Z"
}
```

### Nilai
```json
{
  "id": 1,
  "idSiswa": 1,
  "idMapel": 1,
  "semester": 1,
  "nilaiP": 85.5,
  "nilaiK": 88.0,
  "nilaiUts": 82.0,
  "nilaiUas": 87.5,
  "nilaiTugas": 90.0,
  "nilaiPancasila": 89.0,
  "score": 86.8
}
```

## Error Codes

- `400` - Bad Request (Validation error)
- `401` - Unauthorized (Not authenticated)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `409` - Conflict (Duplicate resource)
- `500` - Internal Server Error

## Validation Rules

### User Creation
- `nama`: min 2 characters
- `username`: min 3 characters, unique
- `email`: valid email, unique
- `password`: min 6 characters
- `role`: must be KURIKULUM, GURU, or SISWA

### Siswa Creation
- `nisn`: min 8 characters, unique
- `nama`: min 2 characters
- `idUser`: must be valid user ID

### Guru Creation
- `nama`: min 2 characters
- `rombel`: required
- `mapel`: required
- `idUser`: must be valid user ID

## Rate Limiting
API endpoints implement rate limiting to prevent abuse. Excessive requests will return HTTP 429.

## Security
- All requests require valid authentication
- Role-based access control enforced
- Input validation on all endpoints
- SQL injection prevention via Prisma ORM
- Password hashing with bcryptjs