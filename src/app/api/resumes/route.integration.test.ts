import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { createMocks } from 'node-mocks-http'
import { GET, POST } from './route'
import { testPrisma } from '@/test/setup-integration'
import { hashPassword, createSession } from '@/lib/auth/session'
import { SignJWT } from 'jose'

// Test utilities
async function createTestUser() {
  const passwordHash = await hashPassword('TestPass123!')
  const user = await testPrisma.user.create({
    data: {
      email: `test-${Date.now()}@careerkit.dev`,
      name: 'Test User',
      passwordHash,
    },
  })
  return user
}

async function createAuthToken(userId: string) {
  const secret = new TextEncoder().encode(process.env.AUTH_SECRET || 'test-secret-key-for-testing-only-32chars')
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secret)
  return token
}

function createAuthenticatedRequest(method: 'GET' | 'POST', body?: any, userId?: string) {
  const { req, res } = createMocks({ method })

  if (body) {
    req.body = body
    req.headers['content-type'] = 'application/json'
  }

  if (userId) {
    const token = await createAuthToken(userId)
    req.cookies['auth-token'] = token
  }

  return { req, res }
}

describe('API /api/resumes - Integration Tests', () => {
  let testUser: Awaited<ReturnType<typeof createTestUser>>
  let authToken: string

  beforeEach(async () => {
    testUser = await createTestUser()
    authToken = await createAuthToken(testUser.id)
  })

  afterEach(async () => {
    // Clean up resumes
    await testPrisma.resume.deleteMany({ where: { userId: testUser.id } })
  })

  describe('POST /api/resumes', () => {
    const validResumeData = {
      title: 'Test Resume',
      details: {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+1-555-0123',
        location: 'San Francisco, CA',
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe',
        website: 'https://johndoe.dev',
      },
      experience: [
        {
          company: 'Tech Corp',
          position: 'Senior Software Engineer',
          startDate: '2022-01-01',
          endDate: '2024-01-01',
          current: false,
          description: 'Built scalable microservices using TypeScript and Node.js. Led a team of 5 engineers.',
        },
      ],
      education: [
        {
          institution: 'University of Technology',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          startDate: '2018-09-01',
          endDate: '2022-06-01',
          gpa: '3.8',
        },
      ],
      skills: [
        { name: 'TypeScript', category: 'technical' },
        { name: 'React', category: 'framework' },
        { name: 'Node.js', category: 'technical' },
        { name: 'PostgreSQL', category: 'database' },
      ],
      projects: [],
      professionalSummary: 'Experienced software engineer with 5+ years building scalable web applications.',
    }

    it('should create resume for authenticated user', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: validResumeData,
        headers: {
          'content-type': 'application/json',
          cookie: `auth-token=${authToken}`,
        },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(201)

      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.resume).toBeDefined()
      expect(data.resume.title).toBe('Test Resume')
      expect(data.resume.userId).toBe(testUser.id)
    })

    it('should return 401 for unauthenticated request', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: validResumeData,
        headers: { 'content-type': 'application/json' },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(401)
    })

    it('should return 400 for invalid resume data', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { title: '', details: { fullName: '', email: 'invalid' } },
        headers: {
          'content-type': 'application/json',
          cookie: `auth-token=${authToken}`,
        },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(400)

      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.errors).toBeDefined()
    })

    it('should validate experience dates', async () => {
      const invalidData = {
        ...validResumeData,
        experience: [
          {
            ...validResumeData.experience[0],
            startDate: 'invalid-date',
            endDate: '2024-01-01',
          },
        ],
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: invalidData,
        headers: {
          'content-type': 'application/json',
          cookie: `auth-token=${authToken}`,
        },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(400)
    })

    it('should require at least one experience entry', async () => {
      const invalidData = { ...validResumeData, experience: [] }

      const { req, res } = createMocks({
        method: 'POST',
        body: invalidData,
        headers: {
          'content-type': 'application/json',
          cookie: `auth-token=${authToken}`,
        },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(400)
    })

    it('should require at least one skill', async () => {
      const invalidData = { ...validResumeData, skills: [] }

      const { req, res } = createMocks({
        method: 'POST',
        body: invalidData,
        headers: {
          'content-type': 'application/json',
          cookie: `auth-token=${authToken}`,
        },
      })

      await POST(req)

      expect(res._getStatusCode()).toBe(400)
    })
  })

  describe('GET /api/resumes', () => {
    beforeEach(async () => {
      // Create test resumes
      await testPrisma.resume.createMany({
        data: [
          {
            userId: testUser.id,
            title: 'Resume 1',
            details: { fullName: 'John', email: 'john@test.com' },
            experience: [{ company: 'Corp', position: 'Eng', startDate: '2022-01-01', endDate: '2023-01-01', current: false, description: '' }],
            education: [{ institution: 'Uni', degree: 'BS', fieldOfStudy: 'CS', startDate: '2018-09-01', endDate: '2022-06-01' }],
            skills: [{ name: 'TS', category: 'technical' }],
            projects: [],
            professionalSummary: '',
          },
          {
            userId: testUser.id,
            title: 'Resume 2',
            details: { fullName: 'John', email: 'john@test.com' },
            experience: [{ company: 'Corp2', position: 'Senior', startDate: '2023-01-01', endDate: '', current: true, description: '' }],
            education: [{ institution: 'Uni', degree: 'BS', fieldOfStudy: 'CS', startDate: '2018-09-01', endDate: '2022-06-01' }],
            skills: [{ name: 'React', category: 'framework' }],
            projects: [],
            professionalSummary: '',
          },
        ],
      })
    })

    it('should return resumes for authenticated user', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        headers: { cookie: `auth-token=${authToken}` },
      })

      await GET(req)

      expect(res._getStatusCode()).toBe(200)

      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.resumes).toHaveLength(2)
      expect(data.resumes[0].title).toBe('Resume 2') // Most recent first
      expect(data.resumes[1].title).toBe('Resume 1')
    })

    it('should return 401 for unauthenticated request', async () => {
      const { req, res } = createMocks({ method: 'GET' })

      await GET(req)

      expect(res._getStatusCode()).toBe(401)
    })

    it('should only return resumes for the authenticated user', async () => {
      // Create another user with a resume
      const otherUser = await testPrisma.user.create({
        data: {
          email: `other-${Date.now()}@careerkit.dev`,
          name: 'Other User',
          passwordHash: await hashPassword('TestPass123!'),
        },
      })

      await testPrisma.resume.create({
        data: {
          userId: otherUser.id,
          title: 'Other User Resume',
          details: { fullName: 'Other', email: 'other@test.com' },
          experience: [{ company: 'Corp', position: 'Eng', startDate: '2022-01-01', endDate: '2023-01-01', current: false, description: '' }],
          education: [{ institution: 'Uni', degree: 'BS', fieldOfStudy: 'CS', startDate: '2018-09-01', endDate: '2022-06-01' }],
          skills: [{ name: 'Python', category: 'technical' }],
          projects: [],
          professionalSummary: '',
        },
      })

      const { req, res } = createMocks({
        method: 'GET',
        headers: { cookie: `auth-token=${authToken}` },
      })

      await GET(req)

      expect(res._getStatusCode()).toBe(200)

      const data = JSON.parse(res._getData())
      expect(data.resumes).toHaveLength(2)
      expect(data.resumes.every((r: any) => r.userId === testUser.id)).toBe(true)
    })
  })
})