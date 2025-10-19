'use client'

import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Calendar, Trophy, MessageSquare, TrendingUp, Brain } from 'lucide-react'

export function SiswaDashboard() {
  const { data: session } = useSession()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Dashboard Siswa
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
              Nilai Rata-rata
            </CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.5</div>
            <p className="text-xs text-muted-foreground">
              Peringkat #5 kelas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Modul Selesai
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18/24</div>
            <p className="text-xs text-muted-foreground">
              75% completion
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tugas Selesai
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              3 pending review
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Poin Interaksi
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">450</div>
            <p className="text-xs text-muted-foreground">
              +50 minggu ini
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>EduChat AI</CardTitle>
            <CardDescription>
              Konsultasi dan belajar dengan AI assistant
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full mb-2">Mulai Chat dengan AI</Button>
            <p className="text-sm text-muted-foreground">
              Dapatkan bantuan belajar, rekomendasi learning path, dan jawaban pertanyaan pendidikan.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Analisis Minat Bakat</CardTitle>
            <CardDescription>
              Temukan potensi dan karir masa depan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full mb-2">
              Mulai Tes Minat Bakat
            </Button>
            <p className="text-sm text-muted-foreground">
              AI akan menganalisis minat, bakat, dan kepribadian Anda.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Button className="h-20 flex-col gap-2">
          <BookOpen className="h-6 w-6" />
          Jadwal Hari Ini
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <MessageSquare className="h-6 w-6" />
          Room Diskusi
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <TrendingUp className="h-6 w-6" />
          Grafik Nilai
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <Brain className="h-6 w-6" />
          Learning Path
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Jadwal Pelajaran Hari Ini</CardTitle>
          <CardDescription>
            Senin, 19 Oktober 2025
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Matematika</p>
                  <p className="text-sm text-muted-foreground">07:00 - 08:30</p>
                </div>
              </div>
              <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                Sedang Berlangsung
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <div>
                  <p className="font-medium">Fisika</p>
                  <p className="text-sm text-muted-foreground">08:30 - 10:00</p>
                </div>
              </div>
              <span className="text-sm text-gray-600">08:30</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <div>
                  <p className="font-medium">Bahasa Indonesia</p>
                  <p className="text-sm text-muted-foreground">10:15 - 11:45</p>
                </div>
              </div>
              <span className="text-sm text-gray-600">10:15</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}