'use client'

import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, BookOpen, FileText, MessageSquare } from 'lucide-react'

export function GuruDashboard() {
  const { data: session } = useSession()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Dashboard Guru
        </h2>
        <div className="flex items-center space-x-2">
          <p className="text-sm text-muted-foreground">
            Welcome back, {session?.user?.name}
          </p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Siswa
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32</div>
            <p className="text-xs text-muted-foreground">
              Kelas XII IPA 1
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Modul Pelajaran
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              Terunggah semester ini
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tugas Aktif
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              Menunggu penilaian
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Rata-rata Nilai
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85.4</div>
            <p className="text-xs text-muted-foreground">
              +2.3% dari sebelumnya
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Administrasi Guru AI</CardTitle>
            <CardDescription>
              Analisis RPP dan Silabus dengan AI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full mb-2">Upload RPP/Silabus</Button>
            <p className="text-sm text-muted-foreground">
              AI akan menganalisis dan menghasilkan ringkasan materi serta rekomendasi gaya mengajar.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Room Diskusi</CardTitle>
            <CardDescription>
              Kelola ruang diskusi kelas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full mb-2">
              Buat Room Baru
            </Button>
            <p className="text-sm text-muted-foreground">
              3 room diskusi aktif
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Button className="h-20 flex-col gap-2">
          <FileText className="h-6 w-6" />
          Kelola Nilai
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <BookOpen className="h-6 w-6" />
          Upload Modul
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <MessageSquare className="h-6 w-6" />
          Bank Soal
        </Button>
      </div>
    </div>
  )
}