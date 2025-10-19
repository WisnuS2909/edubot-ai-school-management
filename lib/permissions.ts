export type UserRole = 'KURIKULUM' | 'GURU' | 'SISWA'

export interface Permission {
  can: {
    // Kurikulum permissions
    manageAllUsers: boolean
    manageSchedule: boolean
    viewAllGrades: boolean
    manageStudents: boolean
    manageTeachers: boolean
    manageSubjects: boolean
    manageClasses: boolean
    
    // Guru permissions
    manageOwnClasses: boolean
    manageOwnSubjects: boolean
    gradeStudents: boolean
    createModules: boolean
    manageBankSoal: boolean
    createRoomDiskusi: boolean
    
    // Siswa permissions
    viewOwnGrades: boolean
    viewOwnSchedule: boolean
    viewModules: boolean
    useEduChat: boolean
    joinRoomDiskusi: boolean
    createNotes: boolean
  }
}

export function getPermissions(role: UserRole): Permission {
  switch (role) {
    case 'KURIKULUM':
      return {
        can: {
          // Full access
          manageAllUsers: true,
          manageSchedule: true,
          viewAllGrades: true,
          manageStudents: true,
          manageTeachers: true,
          manageSubjects: true,
          manageClasses: true,
          manageOwnClasses: true,
          manageOwnSubjects: true,
          gradeStudents: true,
          createModules: true,
          manageBankSoal: true,
          createRoomDiskusi: true,
          viewOwnGrades: true,
          viewOwnSchedule: true,
          viewModules: true,
          useEduChat: true,
          joinRoomDiskusi: true,
          createNotes: true
        }
      }
    
    case 'GURU':
      return {
        can: {
          // Limited access
          manageAllUsers: false,
          manageSchedule: false,
          viewAllGrades: false,
          manageStudents: false,
          manageTeachers: false,
          manageSubjects: false,
          manageClasses: false,
          manageOwnClasses: true,
          manageOwnSubjects: true,
          gradeStudents: true,
          createModules: true,
          manageBankSoal: true,
          createRoomDiskusi: true,
          viewOwnGrades: false,
          viewOwnSchedule: true,
          viewModules: true,
          useEduChat: true,
          joinRoomDiskusi: true,
          createNotes: true
        }
      }
    
    case 'SISWA':
      return {
        can: {
          // Student access
          manageAllUsers: false,
          manageSchedule: false,
          viewAllGrades: false,
          manageStudents: false,
          manageTeachers: false,
          manageSubjects: false,
          manageClasses: false,
          manageOwnClasses: false,
          manageOwnSubjects: false,
          gradeStudents: false,
          createModules: false,
          manageBankSoal: false,
          createRoomDiskusi: true,
          viewOwnGrades: true,
          viewOwnSchedule: true,
          viewModules: true,
          useEduChat: true,
          joinRoomDiskusi: true,
          createNotes: true
        }
      }
    
    default:
      return {
        can: {
          manageAllUsers: false,
          manageSchedule: false,
          viewAllGrades: false,
          manageStudents: false,
          manageTeachers: false,
          manageSubjects: false,
          manageClasses: false,
          manageOwnClasses: false,
          manageOwnSubjects: false,
          gradeStudents: false,
          createModules: false,
          manageBankSoal: false,
          createRoomDiskusi: false,
          viewOwnGrades: false,
          viewOwnSchedule: false,
          viewModules: false,
          useEduChat: false,
          joinRoomDiskusi: false,
          createNotes: false
        }
      }
  }
}

export function hasPermission(
  role: UserRole,
  permission: keyof Permission['can']
): boolean {
  const permissions = getPermissions(role)
  return permissions.can[permission]
}