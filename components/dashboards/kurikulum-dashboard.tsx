'use client'

import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, BookOpen, Calendar, Settings } from 'lucide-react'

export function KurikulumDashboard() {
  const { data: session } = useSession()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Dashboard Kurikulum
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
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +12% dari bulan lalu
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Guru
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">57</div>
            <p className="text-xs text-muted-foreground">
              +2 guru baru
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Kelas
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">
              12 IPA, 12 IPS
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Mata Pelajaran
            </CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">
              Aktif semester ini
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Manajemen Jadwal AI</CardTitle>
            <CardDescription>
              Optimasi jadwal otomatis menggunakan AI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full mb-2">Generate Jadwal Optimal</Button>
            <p className="text-sm text-muted-foreground">
              AI akan menganalisis constraint dan menghasilkan jadwal terbaik untuk semester ini.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Pengawasan Nilai</CardTitle>
            <CardDescription>
              Monitoring dan evaluasi nilai siswa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full mb-2">
              Lihat Semua Nilai
            </Button>
            <p className="text-sm text-muted-foreground">
              Akses penuh ke semua data nilai siswa.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Button className="h-20 flex-col gap-2">
          <Users className="h-6 w-6" />
          Manajemen Siswa
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <BookOpen className="h-6 w-6" />
          Manajemen Guru
        </Button>
        <Button className="h-20 flex-col gap-2" variant="outline">
          <Calendar className="h-6 w-6" />
          Event Planning
        </Button>
      </div>
    </div>
  )
}