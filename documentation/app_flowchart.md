flowchart TD
    Start[Start] --> Auth[User Authentication]
    Auth --> RoleDec{User Role}
    RoleDec -->|Kurikulum| DashK[Dashboard Kurikulum]
    RoleDec -->|Guru| DashG[Dashboard Guru]
    RoleDec -->|Siswa| DashS[Dashboard Siswa]

    DashK --> CurPlan[Curriculum Planning]
    CurPlan --> Schedule[Scheduling Module]
    Schedule --> Reports[Assessment & Analytics]

    DashG --> ClassMng[Class Management]
    ClassMng --> GradeMng[Grade Management]
    GradeMng --> Reports

    DashS --> Learn[Learning Materials]
    Learn --> Progress[Progress Tracking]
    Progress --> Chat[EduChat]

    Reports --> Chat
    Chat --> File[File Management]
    File --> Integrate[Third-Party Integrations]
    Integrate --> End[End]