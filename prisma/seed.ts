import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create sample users with different roles
  const hashedPassword = await bcrypt.hash('password123', 10)

  // Kurikulum user (Admin)
  const kurikulumUser = await prisma.user.create({
    data: {
      nama: 'Admin Kurikulum',
      username: 'kurikulum',
      password: hashedPassword,
      role: 'KURIKULUM',
      email: 'kurikulum@edubot.com',
      phone: '+6281234567890'
    }
  })

  // Create sample Guru users
  const guruUser1 = await prisma.user.create({
    data: {
      nama: 'Budi Santoso, S.Pd',
      username: 'budi_santoso',
      password: hashedPassword,
      role: 'GURU',
      email: 'budi@edubot.com',
      phone: '+6281234567891'
    }
  })

  const guruUser2 = await prisma.user.create({
    data: {
      nama: 'Siti Aminah, S.Si',
      username: 'siti_aminah',
      password: hashedPassword,
      role: 'GURU',
      email: 'siti@edubot.com',
      phone: '+6281234567892'
    }
  })

  // Create sample Siswa users
  const siswaUser1 = await prisma.user.create({
    data: {
      nama: 'Ahmad Rizki',
      username: 'ahmad_rizki',
      password: hashedPassword,
      role: 'SISWA',
      email: 'ahmad@edubot.com',
      phone: '+6281234567893'
    }
  })

  const siswaUser2 = await prisma.user.create({
    data: {
      nama: 'Dewi Kartika',
      username: 'dewi_kartika',
      password: hashedPassword,
      role: 'SISWA',
      email: 'dewi@edubot.com',
      phone: '+6281234567894'
    }
  })

  // Create Guru profiles
  const guru1 = await prisma.guru.create({
    data: {
      idUser: guruUser1.id,
      nama: 'Budi Santoso, S.Pd',
      rombel: 'XII-1',
      mapel: 'Matematika',
      walikelas: true
    }
  })

  const guru2 = await prisma.guru.create({
    data: {
      idUser: guruUser2.id,
      nama: 'Siti Aminah, S.Si',
      rombel: 'XII-2',
      mapel: 'Fisika',
      walikelas: false
    }
  })

  // Create Siswa profiles
  const siswa1 = await prisma.siswa.create({
    data: {
      idUser: siswaUser1.id,
      nisn: '0034567890',
      nama: 'Ahmad Rizki',
      noOrtu: '+6281122334455',
      minat: 'Teknologi, Matematika',
      bakat: 'Logika, Problem Solving',
      score: 85
    }
  })

  const siswa2 = await prisma.siswa.create({
    data: {
      idUser: siswaUser2.id,
      nisn: '0034567891',
      nama: 'Dewi Kartika',
      noOrtu: '+6281122334456',
      minat: 'Sains, Lingkungan',
      bakat: 'Analisis, Penelitian',
      score: 90
    }
  })

  // Create sample Kelas
  const kelas1 = await prisma.kelas.create({
    data: {
      namaKelas: 'XII IPA 1',
      rombel: 'IPA',
      idKetuaKelas: siswa1.id
    }
  })

  const kelas2 = await prisma.kelas.create({
    data: {
      namaKelas: 'XII IPA 2',
      rombel: 'IPA',
      idKetuaKelas: siswa2.id
    }
  })

  // Create sample Mapel
  const mapel1 = await prisma.mapel.create({
    data: {
      namaMapel: 'Matematika',
      rombel: 'XII'
    }
  })

  const mapel2 = await prisma.mapel.create({
    data: {
      namaMapel: 'Fisika',
      rombel: 'XII'
    }
  })

  // Create Pengajar assignments
  await prisma.pengajar.create({
    data: {
      idGuru: guru1.id,
      idMapel: mapel1.id,
      idKelas: kelas1.id
    }
  })

  await prisma.pengajar.create({
    data: {
      idGuru: guru2.id,
      idMapel: mapel2.id,
      idKelas: kelas2.id
    }
  })

  // Create sample Modul
  await prisma.modul.create({
    data: {
      idKelas: kelas1.id,
      kategori: 'Pelajaran',
      idMapel: mapel1.id,
      judul: 'Turunan Fungsi',
      materi: 'Konsep dasar turunan dan aplikasinya',
      text: 'Turunan adalah ukuran bagaimana sebuah fungsi berubah seiring perubahan nilai inputnya...',
      rangkuman: 'Pemahaman konsep turunan sangat penting dalam kalkulus'
    }
  })

  // Create sample Nilai
  await prisma.nilai.create({
    data: {
      idSiswa: siswa1.id,
      idMapel: mapel1.id,
      semester: 1,
      nilaiP: 85.5,
      nilaiK: 88.0,
      nilaiUts: 82.0,
      nilaiUas: 87.5,
      nilaiTugas: 90.0,
      nilaiPancasila: 89.0,
      score: 86.8
    }
  })

  await prisma.nilai.create({
    data: {
      idSiswa: siswa2.id,
      idMapel: mapel2.id,
      semester: 1,
      nilaiP: 92.0,
      nilaiK: 94.5,
      nilaiUts: 90.5,
      nilaiUas: 93.0,
      nilaiTugas: 95.0,
      nilaiPancasila: 91.5,
      score: 92.8
    }
  })

  // Create sample Absensi
  const today = new Date()
  await prisma.absensi.createMany({
    data: [
      {
        idUser: siswaUser1.id,
        tanggal: today,
        status: 'HADIR'
      },
      {
        idUser: siswaUser2.id,
        tanggal: today,
        status: 'HADIR'
      },
      {
        idUser: guruUser1.id,
        tanggal: today,
        status: 'HADIR'
      }
    ]
  })

  // Create sample Bank Soal
  await prisma.bankSoal.create({
    data: {
      idMapel: mapel1.id,
      idGuru: guru1.id,
      kodeSoal: 'MATH001',
      pertanyaan: 'Berapa turunan dari fungsi f(x) = 3x² + 2x - 5?',
      kunciJawaban: 'f\'(x) = 6x + 2'
    }
  })

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })