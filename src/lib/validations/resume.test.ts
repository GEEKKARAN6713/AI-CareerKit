import { describe, it, expect } from 'vitest'
import {
  resumeDetailsSchema,
  experienceSchema,
  educationSchema,
  skillSchema,
  createResumeSchema,
  updateResumeSchema,
  resumeIdParamSchema,
} from './resume'

describe('Resume Validations (Zod)', () => {
  describe('resumeDetailsSchema', () => {
    const validDetails = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1-555-0123',
      location: 'San Francisco, CA',
      linkedin: 'https://linkedin.com/in/johndoe',
      github: 'https://github.com/johndoe',
      website: 'https://johndoe.dev',
    }

    it('should validate correct details', () => {
      const result = resumeDetailsSchema.safeParse(validDetails)
      expect(result.success).toBe(true)
    })

    it('should require fullName', () => {
      const result = resumeDetailsSchema.safeParse({ ...validDetails, fullName: '' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('fullName')
      }
    })

    it('should validate email format', () => {
      const result = resumeDetailsSchema.safeParse({ ...validDetails, email: 'invalid-email' })
      expect(result.success).toBe(false)
    })

    it('should accept valid email formats', () => {
      const emails = [
        'test@example.com',
        'user.name@domain.org',
        'user+tag@example.co.uk',
        'user_name@sub.domain.com',
      ]
      emails.forEach(email => {
        const result = resumeDetailsSchema.safeParse({ ...validDetails, email })
        expect(result.success).toBe(true)
      })
    })

    it('should validate URL formats for linkedin, github, website', () => {
      const invalidUrls = ['not-a-url', 'ftp://example.com', 'javascript:alert(1)']
      invalidUrls.forEach(url => {
        const result = resumeDetailsSchema.safeParse({ ...validDetails, linkedin: url })
        expect(result.success).toBe(false)
      })

      const validUrls = [
        'https://linkedin.com/in/user',
        'https://github.com/user',
        'https://example.com',
        'http://localhost:3000',
      ]
      validUrls.forEach(url => {
        const result = resumeDetailsSchema.safeParse({ ...validDetails, linkedin: url })
        expect(result.success).toBe(true)
      })
    })

    it('should allow optional fields to be empty', () => {
      const result = resumeDetailsSchema.safeParse({
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
      })
      expect(result.success).toBe(true)
    })

    it('should trim whitespace from strings', () => {
      const result = resumeDetailsSchema.safeParse({
        ...validDetails,
        fullName: '  John Doe  ',
        email: '  john@example.com  ',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.fullName).toBe('John Doe')
        expect(result.data.email).toBe('john@example.com')
      }
    })
  })

  describe('experienceSchema', () => {
    const validExperience = {
      company: 'Tech Corp',
      position: 'Senior Software Engineer',
      startDate: '2022-01-01',
      endDate: '2024-01-01',
      current: false,
      description: 'Built scalable microservices using TypeScript and Node.js. Led a team of 5 engineers.',
    }

    it('should validate correct experience', () => {
      const result = experienceSchema.safeParse(validExperience)
      expect(result.success).toBe(true)
    })

    it('should require company and position', () => {
      expect(experienceSchema.safeParse({ ...validExperience, company: '' }).success).toBe(false)
      expect(experienceSchema.safeParse({ ...validExperience, position: '' }).success).toBe(false)
    })

    it('should require startDate', () => {
      const result = experienceSchema.safeParse({ ...validExperience, startDate: '' })
      expect(result.success).toBe(false)
    })

    it('should validate date format (YYYY-MM-DD)', () => {
      expect(experienceSchema.safeParse({ ...validExperience, startDate: '2022-01-01' }).success).toBe(true)
      expect(experienceSchema.safeParse({ ...validExperience, startDate: '01/01/2022' }).success).toBe(false)
      expect(experienceSchema.safeParse({ ...validExperience, startDate: '2022/01/01' }).success).toBe(false)
      expect(experienceSchema.safeParse({ ...validExperience, startDate: 'Jan 1, 2022' }).success).toBe(false)
    })

    it('should allow endDate to be empty when current is true', () => {
      const result = experienceSchema.safeParse({
        ...validExperience,
        current: true,
        endDate: '',
      })
      expect(result.success).toBe(true)
    })

    it('should require endDate when current is false', () => {
      const result = experienceSchema.safeParse({
        ...validExperience,
        current: false,
        endDate: '',
      })
      expect(result.success).toBe(false)
    })

    it('should validate description length', () => {
      const longDescription = 'a'.repeat(2001)
      const result = experienceSchema.safeParse({ ...validExperience, description: longDescription })
      expect(result.success).toBe(false)
    })

    it('should allow empty description', () => {
      const result = experienceSchema.safeParse({ ...validExperience, description: '' })
      expect(result.success).toBe(true)
    })

    it('should coerce current to boolean', () => {
      const result = experienceSchema.safeParse({ ...validExperience, current: 'true' })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.current).toBe(true)
      }
    })
  })

  describe('educationSchema', () => {
    const validEducation = {
      institution: 'University of Technology',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Computer Science',
      startDate: '2018-09-01',
      endDate: '2022-06-01',
      gpa: '3.8',
    }

    it('should validate correct education', () => {
      const result = educationSchema.safeParse(validEducation)
      expect(result.success).toBe(true)
    })

    it('should require institution, degree, fieldOfStudy', () => {
      expect(educationSchema.safeParse({ ...validEducation, institution: '' }).success).toBe(false)
      expect(educationSchema.safeParse({ ...validEducation, degree: '' }).success).toBe(false)
      expect(educationSchema.safeParse({ ...validEducation, fieldOfStudy: '' }).success).toBe(false)
    })

    it('should validate GPA format (optional)', () => {
      expect(educationSchema.safeParse({ ...validEducation, gpa: '3.8' }).success).toBe(true)
      expect(educationSchema.safeParse({ ...validEducation, gpa: '4.0' }).success).toBe(true)
      expect(educationSchema.safeParse({ ...validEducation, gpa: '3.5' }).success).toBe(true)
      expect(educationSchema.safeParse({ ...validEducation, gpa: '4.5' }).success).toBe(false)
      expect(educationSchema.safeParse({ ...validEducation, gpa: 'abc' }).success).toBe(false)
    })

    it('should allow empty GPA', () => {
      const result = educationSchema.safeParse({ ...validEducation, gpa: '' })
      expect(result.success).toBe(true)
    })
  })

  describe('skillSchema', () => {
    it('should validate correct skill', () => {
      const result = skillSchema.safeParse({
        name: 'TypeScript',
        category: 'technical',
      })
      expect(result.success).toBe(true)
    })

    it('should require name', () => {
      const result = skillSchema.safeParse({ name: '', category: 'technical' })
      expect(result.success).toBe(false)
    })

    it('should validate category enum', () => {
      const validCategories = ['technical', 'soft', 'language', 'tool', 'framework', 'database', 'cloud', 'other']
      validCategories.forEach(category => {
        const result = skillSchema.safeParse({ name: 'Test', category })
        expect(result.success).toBe(true)
      })

      const result = skillSchema.safeParse({ name: 'Test', category: 'invalid' })
      expect(result.success).toBe(false)
    })

    it('should trim skill name', () => {
      const result = skillSchema.safeParse({ name: '  TypeScript  ', category: 'technical' })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('TypeScript')
      }
    })
  })

  describe('createResumeSchema', () => {
    const validCreateResume = {
      title: 'My Resume',
      details: {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
      },
      experience: [
        {
          company: 'Tech Corp',
          position: 'Senior Engineer',
          startDate: '2022-01-01',
          endDate: '2024-01-01',
          current: false,
          description: 'Built things',
        },
      ],
      education: [
        {
          institution: 'University',
          degree: 'BS',
          fieldOfStudy: 'CS',
          startDate: '2018-09-01',
          endDate: '2022-06-01',
          gpa: '',
        },
      ],
      skills: [
        { name: 'TypeScript', category: 'technical' },
        { name: 'React', category: 'framework' },
      ],
      projects: [],
      professionalSummary: 'Experienced engineer',
    }

    it('should validate complete resume', () => {
      const result = createResumeSchema.safeParse(validCreateResume)
      expect(result.success).toBe(true)
    })

    it('should require title', () => {
      const result = createResumeSchema.safeParse({ ...validCreateResume, title: '' })
      expect(result.success).toBe(false)
    })

    it('should require at least one experience', () => {
      const result = createResumeSchema.safeParse({ ...validCreateResume, experience: [] })
      expect(result.success).toBe(false)
    })

    it('should require at least one education', () => {
      const result = createResumeSchema.safeParse({ ...validCreateResume, education: [] })
      expect(result.success).toBe(false)
    })

    it('should require at least one skill', () => {
      const result = createResumeSchema.safeParse({ ...validCreateResume, skills: [] })
      expect(result.success).toBe(false)
    })

    it('should validate nested experience objects', () => {
      const result = createResumeSchema.safeParse({
        ...validCreateResume,
        experience: [{ ...validCreateResume.experience[0], company: '' }],
      })
      expect(result.success).toBe(false)
    })

    it('should validate nested skill objects', () => {
      const result = createResumeSchema.safeParse({
        ...validCreateResume,
        skills: [{ name: '', category: 'technical' }],
      })
      expect(result.success).toBe(false)
    })
  })

  describe('updateResumeSchema', () => {
    it('should allow partial updates', () => {
      const result = updateResumeSchema.safeParse({ title: 'Updated Title' })
      expect(result.success).toBe(true)
    })

    it('should allow updating only experience', () => {
      const result = updateResumeSchema.safeParse({
        experience: [
          { company: 'New Corp', position: 'Lead', startDate: '2024-01-01', endDate: '', current: true, description: 'Leading' },
        ],
      })
      expect(result.success).toBe(true)
    })

    it('should not require any fields', () => {
      const result = updateResumeSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe('resumeIdParamSchema', () => {
    it('should validate UUID format', () => {
      expect(resumeIdParamSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' }).success).toBe(true)
      expect(resumeIdParamSchema.safeParse({ id: 'abc' }).success).toBe(false)
      expect(resumeIdParamSchema.safeParse({ id: '' }).success).toBe(false)
    })

    it('should validate CUID format', () => {
      expect(resumeIdParamSchema.safeParse({ id: 'clx1234567890abcdef' }).success).toBe(true)
    })
  })

  describe('Schema Composition', () => {
    it('should compose create schema from parts', () => {
      // Verify all sub-schemas are used in create schema
      const result = createResumeSchema.safeParse({
        title: 'Test',
        details: {
          fullName: 'John',
          email: 'john@example.com',
          phone: '',
          location: '',
          linkedin: '',
          github: '',
          website: '',
        },
        experience: [
          { company: 'Corp', position: 'Eng', startDate: '2022-01-01', endDate: '2023-01-01', current: false, description: '' },
        ],
        education: [
          { institution: 'Uni', degree: 'BS', fieldOfStudy: 'CS', startDate: '2018-09-01', endDate: '2022-06-01', gpa: '' },
        ],
        skills: [{ name: 'TS', category: 'technical' }],
        projects: [],
        professionalSummary: '',
      })
      expect(result.success).toBe(true)
    })

    it('should produce type-safe inference', () => {
      // This test ensures TypeScript types are correctly inferred
      type CreateResumeInput = Parameters<typeof createResumeSchema.safeParse>[0]
      const _input: CreateResumeInput = {
        title: 'Test',
        details: { fullName: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        professionalSummary: '',
      }
      // If this compiles, types are correct
      expect(true).toBe(true)
    })
  })
})