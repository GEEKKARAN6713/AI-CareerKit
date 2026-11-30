import { describe, it, expect } from 'vitest'
import {
  resumeDetailsSchema,
  experienceSchema,
  educationSchema,
  skillSchema,
  projectSchema,
} from './resume'

describe('Resume Validations (lib/validations/resume.ts)', () => {
  describe('resumeDetailsSchema', () => {
    it('should validate correct resume details', () => {
      const result = resumeDetailsSchema.safeParse({
        title: 'Senior Engineer Resume',
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+1-555-0123',
        location: 'San Francisco, CA',
        website: 'https://johndoe.dev',
        summary: 'Experienced software engineer...',
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.title).toBe('Senior Engineer Resume')
        expect(result.data.fullName).toBe('John Doe')
      }
    })

    it('should require title', () => {
      const result = resumeDetailsSchema.safeParse({ title: '' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Title is required')
      }
    })

    it('should validate email format', () => {
      expect(resumeDetailsSchema.safeParse({ title: 'Test', email: 'invalid' }).success).toBe(false)
      expect(resumeDetailsSchema.safeParse({ title: 'Test', email: 'valid@test.com' }).success).toBe(true)
      expect(resumeDetailsSchema.safeParse({ title: 'Test', email: '' }).success).toBe(true)
    })

    it('should enforce max lengths', () => {
      const longTitle = 'a'.repeat(101)
      const result = resumeDetailsSchema.safeParse({ title: longTitle })
      expect(result.success).toBe(false)
    })

    it('should allow optional fields to be empty', () => {
      const result = resumeDetailsSchema.safeParse({
        title: 'Test',
        fullName: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        summary: '',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('experienceSchema', () => {
    const validExperience = {
      role: 'Senior Software Engineer',
      company: 'Tech Corp',
      startDate: '2022-01',
      endDate: '2024-01',
      current: false,
      bullets: ['Built scalable APIs', 'Led team of 5'],
    }

    it('should validate correct experience', () => {
      const result = experienceSchema.safeParse(validExperience)
      expect(result.success).toBe(true)
    })

    it('should require role and company', () => {
      expect(experienceSchema.safeParse({ ...validExperience, role: '' }).success).toBe(false)
      expect(experienceSchema.safeParse({ ...validExperience, company: '' }).success).toBe(false)
    })

    it('should require startDate', () => {
      const result = experienceSchema.safeParse({ ...validExperience, startDate: '' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Start date is required')
      }
    })

    it('should allow empty endDate when current is true', () => {
      const result = experienceSchema.safeParse({
        ...validExperience,
        current: true,
        endDate: '',
      })
      expect(result.success).toBe(true)
    })

    it('should default current to false', () => {
      const result = experienceSchema.safeParse({ ...validExperience, current: undefined })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.current).toBe(false)
      }
    })

    it('should default bullets to empty array', () => {
      const result = experienceSchema.safeParse({ ...validExperience, bullets: undefined })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.bullets).toEqual([])
      }
    })

    it('should enforce max bullets', () => {
      const tooManyBullets = Array(11).fill('bullet')
      const result = experienceSchema.safeParse({ ...validExperience, bullets: tooManyBullets })
      expect(result.success).toBe(false)
    })

    it('should enforce max bullet length', () => {
      const longBullet = 'a'.repeat(501)
      const result = experienceSchema.safeParse({ ...validExperience, bullets: [longBullet] })
      expect(result.success).toBe(false)
    })
  })

  describe('educationSchema', () => {
    const validEducation = {
      school: 'University of Technology',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startYear: '2018',
      endYear: '2022',
    }

    it('should validate correct education', () => {
      const result = educationSchema.safeParse(validEducation)
      expect(result.success).toBe(true)
    })

    it('should require school and degree', () => {
      expect(educationSchema.safeParse({ ...validEducation, school: '' }).success).toBe(false)
      expect(educationSchema.safeParse({ ...validEducation, degree: '' }).success).toBe(false)
    })

    it('should allow optional fields to be empty', () => {
      const result = educationSchema.safeParse({
        ...validEducation,
        field: '',
        startYear: '',
        endYear: '',
      })
      expect(result.success).toBe(true)
    })

    it('should enforce max lengths', () => {
      const longSchool = 'a'.repeat(121)
      expect(educationSchema.safeParse({ ...validEducation, school: longSchool }).success).toBe(false)
    })
  })

  describe('skillSchema', () => {
    it('should validate correct skill', () => {
      const result = skillSchema.safeParse({ name: 'TypeScript' })
      expect(result.success).toBe(true)
    })

    it('should require name', () => {
      const result = skillSchema.safeParse({ name: '' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Skill name is required')
      }
    })

    it('should enforce max length', () => {
      const longName = 'a'.repeat(41)
      expect(skillSchema.safeParse({ name: longName }).success).toBe(false)
    })
  })

  describe('projectSchema', () => {
    const validProject = {
      name: 'My Project',
      description: 'A cool project',
      url: 'https://github.com/user/project',
      tech: ['TypeScript', 'React'],
    }

    it('should validate correct project', () => {
      const result = projectSchema.safeParse(validProject)
      expect(result.success).toBe(true)
    })

    it('should require name', () => {
      expect(projectSchema.safeParse({ ...validProject, name: '' }).success).toBe(false)
    })

    it('should validate URL format', () => {
      expect(projectSchema.safeParse({ ...validProject, url: 'not-a-url' }).success).toBe(false)
      expect(projectSchema.safeParse({ ...validProject, url: 'https://valid.com' }).success).toBe(true)
      expect(projectSchema.safeParse({ ...validProject, url: '' }).success).toBe(true)
    })

    it('should enforce max tech items', () => {
      const tooManyTech = Array(16).fill('tech')
      expect(projectSchema.safeParse({ ...validProject, tech: tooManyTech }).success).toBe(false)
    })

    it('should default tech to empty array', () => {
      const result = projectSchema.safeParse({ ...validProject, tech: undefined })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.tech).toEqual([])
      }
    })
  })

  describe('Type inference', () => {
    it('should export correct types', () => {
      // These are compile-time checks - if they compile, types are correct
      type _ResumeDetails = z.infer<typeof resumeDetailsSchema>
      type _Experience = z.infer<typeof experienceSchema>
      type _Education = z.infer<typeof educationSchema>
      type _Skill = z.infer<typeof skillSchema>
      type _Project = z.infer<typeof projectSchema>

      // Runtime check - schemas exist
      expect(resumeDetailsSchema).toBeDefined()
      expect(experienceSchema).toBeDefined()
      expect(educationSchema).toBeDefined()
      expect(skillSchema).toBeDefined()
      expect(projectSchema).toBeDefined()
    })
  })
})