# EduBot AI Features Documentation

## Overview

EduBot integrates Google's Gemini AI API to provide intelligent educational features that enhance the learning experience. All AI features are designed with proper error handling, rate limiting, and caching to ensure optimal performance.

## AI Models Used

- **Model**: `gemini-2.5-flash-preview-09-2025`
- **Safety Settings**: Configured to block harmful content
- **Temperature**: 0.3-0.7 depending on use case
- **Max Output Tokens**: 4096-8192 depending on complexity

## Features

### 1. Schedule Optimization (Kurikulum)

**Endpoint**: `POST /api/kurikulum/schedule/optimize`

**Purpose**: Generate optimal class schedules using AI based on constraints like teacher availability, subject requirements, and school policies.

**Input**:
```json
{
  "constraints": {
    "maxHoursPerDay": 8,
    "maxHoursPerTeacher": 24,
    "breakTimes": [
      {"start": "10:00", "end": "10:15"},
      {"start": "12:00", "end": "13:00"}
    ]
  }
}
```

**Output**:
```json
{
  "schedule": [
    {
      "day": "Senin",
      "classes": [
        {
          "className": "XII IPA 1",
          "schedule": [
            {
              "time": "07:00-08:30",
              "subject": "Matematika",
              "teacher": "Budi Santoso"
            }
          ]
        }
      ]
    }
  ],
  "optimizationScore": 95,
  "conflicts": [],
  "recommendations": ["Jadwal dioptimalkan untuk mengurangi gap waktu"]
}
```

**Features**:
- Exponential backoff for API failures
- Constraint satisfaction
- Conflict detection and resolution
- Optimization scoring

### 2. Teaching Material Analysis (Guru)

**Endpoint**: `POST /api/guru/materials/analyze`

**Purpose**: Analyze RPP (Rencana Pelaksanaan Pembelajaran) and Silabus to provide teaching recommendations and student-friendly summaries.

**Input**:
```json
{
  "rpp": "RPP content here...",
  "silabus": "Silabus content here...",
  "subject": "Matematika",
  "grade": "XII",
  "studentProfile": "Siswa memiliki kemampuan matematika sedang..."
}
```

**Output**:
```json
{
  "summary": "Ringkasan materi pembelajaran",
  "teachingRecommendations": [
    "Gunakan contoh nyata dari kehidupan sehari-hari",
    "Sediakan latihan dengan tingkat kesulitan bertahap"
  ],
  "learningObjectives": [
    "Siswa dapat memahami konsep turunan",
    "Siswa dapat menerapkan turunan dalam masalah nyata"
  ],
  "keyPoints": [
    "Turunan adalah ukuran perubahan fungsi",
    "Aturan rantai untuk fungsi komposit"
  ],
  "assessmentMethods": [
    "Quiz konsep dasar",
    "Proyek aplikasi turunan"
  ],
  "estimatedDuration": "45 menit",
  "difficultyLevel": "Sedang"
}
```

### 3. EduChat (Siswa)

**Endpoint**: 
- `POST /api/siswa/educhat` - Send message
- `GET /api/siswa/educhat` - Get chat history

**Purpose**: AI-powered chatbot for educational Q&A, learning recommendations, and homework help.

**Features**:
- Context-aware responses
- Conversation history
- Caching for common questions
- Personalized learning paths
- Safe content filtering

**Input**:
```json
{
  "message": "Apa itu turunan dalam matematika?",
  "context": {
    "subject": "Matematika",
    "grade": "XII",
    "previousMessages": [
      {"role": "user", "content": "Previous message"},
      {"role": "assistant", "content": "Previous response"}
    ]
  }
}
```

**Output**:
```json
{
  "answer": "Turunan adalah konsep dalam kalkulus yang mengukur bagaimana sebuah fungsi berubah...",
  "explanation": "Secara sederhana, turunan menunjukkan laju perubahan suatu nilai terhadap perubahan nilai lain...",
  "examples": [
    "Jika fungsi f(x) = x², maka turunannya adalah f'(x) = 2x",
    "Dalam fisika, turunan posisi terhadap waktu memberikan kecepatan"
  ],
  "learningPath": [
    "Pelajari konsep limit terlebih dahulu",
    "Praktikkan dengan fungsi sederhana",
    "Terapkan dalam masalah nyata"
  ],
  "relatedTopics": ["Limit", "Integral", "Fungsi"],
  "confidence": 0.95,
  "followUpQuestions": [
    "Apakah Anda ingin contoh soal turunan?",
    "Bagaimana hubungan turunan dengan grafik fungsi?"
  ]
}
```

### 4. Talent Analysis (Siswa)

**Endpoint**: 
- `POST /api/siswa/talent-analysis` - Complete analysis
- `GET /api/siswa/talent-analysis` - Get results

**Purpose**: Comprehensive analysis of student interests, personality, learning styles, and academic performance to provide career guidance.

**Input Questionnaire**:
```json
{
  "interests": ["Teknologi", "Matematika", "Sains"],
  "personalityTraits": ["Analitis", "Pemimpin"],
  "learningStyle": "Visual",
  "stressLevel": "Sedang",
  "academicPerformance": "Baik",
  "careerAspirations": ["Engineer", "Researcher"],
  "extracurricularActivities": ["Robotics", "Debat"]
}
```

**Output**:
```json
{
  "detectedTalents": ["Programming", "Logical Thinking", "Problem Solving"],
  "cognitiveProfile": {
    "logicalThinking": 85,
    "creativity": 70,
    "analyticalSkills": 80,
    "communication": 75
  },
  "learningStyle": "Visual",
  "stressLevel": "Sedang",
  "academicPerformance": {
    "average": 85.5,
    "trend": "Improving"
  },
  "strengthsAndWeaknesses": {
    "strengths": ["Programming", "Logical Thinking", "Problem Solving"],
    "weaknesses": ["Stress Management"]
  },
  "careerRecommendations": [
    "Software Engineer",
    "Data Scientist",
    "IT Consultant"
  ],
  "recommendations": [
    "Fokus pada pengembangan skill programming",
    "Ikuti kompetisi matematika dan sains"
  ],
  "personalityProfile": {
    "primaryTraits": ["Analitis", "Pemimpin"],
    "overallProfile": "Well-balanced personality"
  }
}
```

### 5. Notes Enhancement (Siswa)

**Endpoint**: `POST /api/siswa/notes/enhance`

**Purpose**: AI-powered enhancement of student notes with improved structure, grammar, and additional educational content.

**Input**:
```json
{
  "content": "turunan itu cara ngitung perubahan fungsi kalo x berubah",
  "subject": "Matematika",
  "topic": "Turunan Fungsi"
}
```

**Output**:
```json
{
  "enhancedContent": "Turunan adalah konsep dalam matematika yang mengukur perubahan nilai fungsi ketika variabel input berubah...",
  "structure": {
    "mainPoints": [
      "Definisi turunan sebagai laju perubahan",
      "Rumus dasar turunan"
    ],
    "keyConcepts": [
      "Limit dalam definisi turunan",
      "Notasi turunan (f'(x) atau dy/dx)"
    ],
    "examples": [
      "Turunan dari f(x) = x² adalah f'(x) = 2x",
      "Aplikasi dalam kehidupan sehari-hari"
    ]
  },
  "improvements": [
    "Perbaikan tata bahasa menjadi lebih formal",
    "Penambahan struktur yang logis",
    "Contoh konkret untuk pemahaman"
  ],
  "summary": "Turunan mengukur laju perubahan fungsi dan sangat penting dalam kalkulus dan aplikasi praktis.",
  "studyTips": [
    "Praktikkan dengan berbagai jenis fungsi",
    "Hubungkan dengan grafik fungsi untuk visualisasi"
  ],
  "confidenceScore": 0.92
}
```

## Caching Strategy

To optimize performance and reduce API costs, EduBot implements intelligent caching:

### Cache Keys
- Generated based on input parameters
- Include context information for personalization
- Limited to 100 entries with auto-cleanup

### TTL (Time To Live)
- EduChat: 10 minutes (common questions)
- Notes Enhancement: 30 minutes
- Schedule Optimization: No cache (unique each time)
- Material Analysis: 1 hour

### Cache Hit Rates
- EduChat: ~60-70% for common questions
- Notes Enhancement: ~40-50%
- Overall API cost reduction: ~50%

## Error Handling

### Exponential Backoff
- Maximum 3 retries
- Base delay: 1 second
- Maximum delay: 8 seconds
- Random jitter to prevent thundering herd

### Fallback Mechanisms
- Graceful degradation when AI fails
- Default responses for critical features
- Error logging for monitoring

### Common Error Scenarios
1. **Rate Limiting**: Return cached responses or default messages
2. **Invalid Input**: Provide specific validation feedback
3. **Content Filtering**: Block inappropriate requests
4. **Network Issues**: Retry with exponential backoff

## Rate Limiting

### Implementation
- Per-user rate limiting
- Different limits per role
- Token bucket algorithm

### Limits
- EduChat: 20 requests/hour for students
- Material Analysis: 10 requests/hour for teachers
- Schedule Optimization: 5 requests/hour for admins
- Notes Enhancement: 30 requests/hour for students

## Security

### Content Safety
- Google's built-in safety filters
- Additional prompt engineering for safety
- Monitoring for inappropriate usage

### Data Privacy
- No personal data sent to AI unnecessarily
- Chat logs stored locally
- Option to delete chat history

### Access Control
- Role-based access to AI features
- Input validation and sanitization
- Audit logging for AI usage

## Monitoring

### Metrics Tracked
- API response times
- Error rates by feature
- Cache hit rates
- User satisfaction scores
- Cost per feature

### Logging
- Structured logging for debugging
- Error tracking and alerting
- Performance monitoring
- Usage analytics

## Cost Optimization

### Strategies
1. **Caching**: Reduce redundant API calls
2. **Batch Processing**: Combine multiple requests
3. **Model Selection**: Use appropriate model sizes
4. **Prompt Engineering**: Optimize token usage

### Estimated Costs
- EduChat: ~$0.001 per conversation
- Material Analysis: ~$0.005 per analysis
- Schedule Optimization: ~$0.01 per optimization
- Notes Enhancement: ~$0.002 per enhancement

## Future Enhancements

1. **Voice Input**: Speech-to-text for EduChat
2. **Image Analysis**: Analyze diagrams and charts
3. **Multi-language**: Support for Bahasa and English
4. **Personalization**: ML-based learning style adaptation
5. **Integration**: Learning Management System (LMS) integration

## Configuration

### Environment Variables
```env
GEMINI_API_KEY=your-api-key-here
AI_CACHE_TTL=300000
AI_RATE_LIMIT_ENABLED=true
AI_SAFETY_FILTERS=true
```

### Feature Flags
```typescript
const AI_FEATURES = {
  EDUCHAT: process.env.ENABLE_EDUCHAT === 'true',
  SCHEDULE_OPTIMIZATION: process.env.ENABLE_SCHEDULE_AI === 'true',
  MATERIAL_ANALYSIS: process.env.ENABLE_MATERIAL_AI === 'true',
  TALENT_ANALYSIS: process.env.ENABLE_TALENT_AI === 'true',
  NOTES_ENHANCEMENT: process.env.ENABLE_NOTES_AI === 'true'
}
```