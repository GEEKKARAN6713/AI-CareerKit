import { describe, it, expect, vi } from 'vitest'
import {
  buildResumeBulletPrompt,
  buildProfessionalSummaryPrompt,
  buildATSScorePrompt,
  buildPortfolioThemePrompt,
  buildLinkedInPrompt,
  buildCareerSuggestionsPrompt,
} from './prompts'
import type { ResumeData, Experience, Education, Skill } from '@/types/resume'

// Mock data factories
const createMockExperience = (overrides: Partial<Experience> = {}): Experience => ({
  id: 'exp-1',
  company: 'Tech Corp',
  position: 'Senior Software Engineer',
  startDate: '2022-01-01',
  endDate: '2024-01-01',
  current: false,
  description: 'Built scalable microservices using TypeScript and Node.js',
  ...overrides,
})

const createMockEducation = (overrides: Partial<Education> = {}): Education => ({
  id: 'edu-1',
  institution: 'University of Technology',
  degree: 'Bachelor of Science',
  fieldOfStudy: 'Computer Science',
  startDate: '2018-09-01',
  endDate: '2022-06-01',
  ...overrides,
})

const createMockSkill = (overrides: Partial<Skill> = {}): Skill => ({
  id: 'skill-1',
  name: 'TypeScript',
  category: 'technical',
  ...overrides,
})

const createMockResumeData = (overrides: Partial<ResumeData> = {}): ResumeData => ({
  details: {
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+1-555-0123',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/johndoe',
    github: 'github.com/johndoe',
    website: 'johndoe.dev',
    ...overrides.details,
  },
  experience: [createMockExperience()],
  education: [createMockEducation()],
  skills: [createMockSkill(), { ...createMockSkill(), id: 'skill-2', name: 'React', category: 'technical' }],
  projects: [],
  professionalSummary: 'Experienced software engineer...',
  ...overrides,
})

describe('AI Prompts', () => {
  describe('buildResumeBulletPrompt', () => {
    it('should generate prompt with experience data', () => {
      const experience = createMockExperience()
      const prompt = buildResumeBulletPrompt(experience)

      expect(prompt).toContain('Tech Corp')
      expect(prompt).toContain('Senior Software Engineer')
      expect(prompt).toContain('Built scalable microservices')
      expect(prompt).toContain('ATS-friendly')
      expect(prompt).toContain('bullet points')
    })

    it('should include current role indicator', () => {
      const currentExp = createMockExperience({ current: true, endDate: null })
      const prompt = buildResumeBulletPrompt(currentExp)

      expect(prompt).toContain('Current')
    })

    it('should handle missing optional fields gracefully', () => {
      const minimalExp = createMockExperience({ description: '' })
      const prompt = buildResumeBulletPrompt(minimalExp)

      expect(prompt).toContain('Tech Corp')
      expect(prompt).not.toContain('undefined')
    })
  })

  describe('buildProfessionalSummaryPrompt', () => {
    it('should generate prompt with resume data', () => {
      const resume = createMockResumeData()
      const prompt = buildProfessionalSummaryPrompt(resume)

      expect(prompt).toContain('John Doe')
      expect(prompt).toContain('Tech Corp')
      expect(prompt).toContain('Senior Software Engineer')
      expect(prompt).toContain('TypeScript')
      expect(prompt).toContain('React')
      expect(prompt).toContain('University of Technology')
      expect(prompt).toContain('Computer Science')
      expect(prompt).toContain('professional summary')
    })

    it('should handle empty experience array', () => {
      const resume = createMockResumeData({ experience: [] })
      const prompt = buildProfessionalSummaryPrompt(resume)

      expect(prompt).toContain('No previous experience')
    })

    it('should handle empty skills array', () => {
      const resume = createMockResumeData({ skills: [] })
      const prompt = buildProfessionalSummaryPrompt(resume)

      expect(prompt).toContain('No specific skills listed')
    })
  })

  describe('buildATSScorePrompt', () => {
    it('should generate prompt with resume and job description', () => {
      const resume = createMockResumeData()
      const jobDescription = 'We are looking for a Senior TypeScript Developer with React and Node.js experience.'
      const prompt = buildATSScorePrompt(resume, jobDescription)

      expect(prompt).toContain('John Doe')
      expect(prompt).toContain('Senior TypeScript Developer')
      expect(prompt).toContain('React')
      expect(prompt).toContain('Node.js')
      expect(prompt).toContain('ATS score')
      expect(prompt).toContain('0-100')
      expect(prompt).toContain('strengths')
      expect(prompt).toContain('improvements')
    })

    it('should handle missing job description', () => {
      const resume = createMockResumeData()
      const prompt = buildATSScorePrompt(resume, '')

      expect(prompt).toContain('No job description provided')
    })
  })

  describe('buildPortfolioThemePrompt', () => {
    it('should generate prompt for minimal theme', () => {
      const prompt = buildPortfolioThemePrompt('minimal')

      expect(prompt).toContain('minimal')
      expect(prompt).toContain('clean')
      expect(prompt).toContain('professional')
    })

    it('should generate prompt for gradient theme', () => {
      const prompt = buildPortfolioThemePrompt('gradient')

      expect(prompt).toContain('gradient')
      expect(prompt).toContain('modern')
      expect(prompt).toContain('colorful')
    })

    it('should generate prompt for midnight theme', () => {
      const prompt = buildPortfolioThemePrompt('midnight')

      expect(prompt).toContain('midnight')
      expect(prompt).toContain('dark')
      expect(prompt).toContain('elegant')
    })

    it('should default to minimal for unknown theme', () => {
      const prompt = buildPortfolioThemePrompt('unknown' as any)

      expect(prompt).toContain('minimal')
    })
  })

  describe('buildLinkedInPrompt', () => {
    it('should generate headline prompt for professional tone', () => {
      const resume = createMockResumeData()
      const prompt = buildLinkedInPrompt(resume, 'professional', 'headline')

      expect(prompt).toContain('John Doe')
      expect(prompt).toContain('Senior Software Engineer')
      expect(prompt).toContain('Tech Corp')
      expect(prompt).toContain('professional')
      expect(prompt).toContain('headline')
      expect(prompt).toContain('220 characters')
    })

    it('should generate about section prompt for casual tone', () => {
      const resume = createMockResumeData()
      const prompt = buildLinkedInPrompt(resume, 'casual', 'about')

      expect(prompt).toContain('casual')
      expect(prompt).toContain('about section')
      expect(prompt).toContain('2600 characters')
    })

    it('should generate headline prompt for creative tone', () => {
      const resume = createMockResumeData()
      const prompt = buildLinkedInPrompt(resume, 'creative', 'headline')

      expect(prompt).toContain('creative')
      expect(prompt).toContain('unique')
      expect(prompt).toContain('stand out')
    })
  })

  describe('buildCareerSuggestionsPrompt', () => {
    it('should generate prompt with resume data', () => {
      const resume = createMockResumeData()
      const prompt = buildCareerSuggestionsPrompt(resume)

      expect(prompt).toContain('John Doe')
      expect(prompt).toContain('Tech Corp')
      expect(prompt).toContain('TypeScript')
      expect(prompt).toContain('next roles')
      expect(prompt).toContain('skills to develop')
      expect(prompt).toContain('project ideas')
      expect(prompt).toContain('growth plan')
    })

    it('should handle junior profile', () => {
      const juniorResume = createMockResumeData({
        experience: [createMockExperience({ position: 'Junior Developer', startDate: '2023-06-01', endDate: null, current: true })],
        details: { ...createMockResumeData().details, fullName: 'Jane Junior' },
      })
      const prompt = buildCareerSuggestionsPrompt(juniorResume)

      expect(prompt).toContain('Jane Junior')
      expect(prompt).toContain('Junior Developer')
    })
  })
})

describe('Prompt Validation', () => {
  it('should not contain template literals in output', () => {
    const experience = createMockExperience()
    const prompt = buildResumeBulletPrompt(experience)

    expect(prompt).not.toContain('${')
    expect(prompt).not.toContain('${{')
  })

  it('should produce reasonably sized prompts (< 8000 chars)', () => {
    const resume = createMockResumeData()
    const prompts = [
      buildResumeBulletPrompt(createMockExperience()),
      buildProfessionalSummaryPrompt(resume),
      buildATSScorePrompt(resume, 'Job description here'),
      buildPortfolioThemePrompt('minimal'),
      buildLinkedInPrompt(resume, 'professional', 'headline'),
      buildCareerSuggestionsPrompt(resume),
    ]

    prompts.forEach(prompt => {
      expect(prompt.length).toBeLessThan(8000)
    })
  })

  it('should escape special characters in user input', () => {
    const maliciousExp = createMockExperience({
      company: 'Company <script>alert(1)</script>',
      description: 'Description with "quotes" and \'apostrophes\'',
    })
    const prompt = buildResumeBulletPrompt(maliciousExp)

    // Should not break the prompt structure
    expect(prompt).toContain('Company')
    expect(prompt).not.toContain('<script>')
  })
})