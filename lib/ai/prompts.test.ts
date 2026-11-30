import { describe, it, expect } from 'vitest'
import {
  bulletsPrompt,
  summaryPrompt,
  atsScorePrompt,
  linkedinHeadlinePrompt,
  linkedinAboutPrompt,
  careerSuggestionsPrompt,
} from './prompts'

describe('AI Prompts (lib/ai/prompts.ts)', () => {
  describe('bulletsPrompt', () => {
    it('should generate prompt with role, company, and description', () => {
      const result = bulletsPrompt('Senior Software Engineer', 'Tech Corp', 'Built scalable microservices')

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('Senior Software Engineer')
      expect(result.prompt).toContain('Tech Corp')
      expect(result.prompt).toContain('Built scalable microservices')
      expect(result.prompt).toContain('ATS-friendly')
      expect(result.prompt).toContain('action verb')
    })

    it('should handle undefined company', () => {
      const result = bulletsPrompt('Software Engineer', undefined, 'Wrote code')

      expect(result.prompt).toContain('Software Engineer')
      expect(result.prompt).not.toContain('undefined')
      expect(result.prompt).not.toContain('at ""')
    })

    it('should include system prompt', () => {
      const result = bulletsPrompt('Role', 'Company', 'Description')
      expect(result.system).toContain('expert career coach')
      expect(result.system).toContain('resume writer')
    })
  })

  describe('summaryPrompt', () => {
    it('should generate prompt with role, experience, and skills', () => {
      const result = summaryPrompt('Senior Engineer', '5 years at Tech Corp', 'TypeScript, React, Node.js')

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('Senior Engineer')
      expect(result.prompt).toContain('5 years at Tech Corp')
      expect(result.prompt).toContain('TypeScript, React, Node.js')
      expect(result.prompt).toContain('professional resume summary')
      expect(result.prompt).toContain('2-3 sentences')
    })

    it('should handle empty experience and skills', () => {
      const result = summaryPrompt('Junior Developer', '', '')

      expect(result.prompt).toContain('Junior Developer')
      expect(result.prompt).toContain('None provided')
      expect(result.prompt).toContain('None provided')
    })
  })

  describe('atsScorePrompt', () => {
    it('should generate prompt with resume text', () => {
      const resumeText = 'John Doe\nSenior Engineer\nTech Corp\nTypeScript, React'
      const result = atsScorePrompt(resumeText)

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('John Doe')
      expect(result.prompt).toContain('ATS (applicant tracking system)')
      expect(result.prompt).toContain('STRICT JSON only')
      expect(result.prompt).toContain('score')
      expect(result.prompt).toContain('strengths')
      expect(result.prompt).toContain('improvements')
    })

    it('should require JSON response format', () => {
      const result = atsScorePrompt('test resume')
      expect(result.prompt).toContain('matching exactly this shape')
      expect(result.prompt).toContain('"score"')
    })
  })

  describe('linkedinHeadlinePrompt', () => {
    it('should generate headline prompt with role, skills, and tone', () => {
      const result = linkedinHeadlinePrompt('Software Engineer', 'TypeScript, React', 'professional')

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('Software Engineer')
      expect(result.prompt).toContain('TypeScript, React')
      expect(result.prompt).toContain('professional')
      expect(result.prompt).toContain('220 characters')
      expect(result.prompt).toContain('3 LinkedIn headline options')
    })

    it('should handle missing skills', () => {
      const result = linkedinHeadlinePrompt('Developer', '', 'casual')
      expect(result.prompt).toContain('not specified')
    })
  })

  describe('linkedinAboutPrompt', () => {
    it('should generate about section prompt', () => {
      const result = linkedinAboutPrompt('Senior Engineer', 'Led teams', 'TypeScript, Go', 'creative')

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('Senior Engineer')
      expect(result.prompt).toContain('Led teams')
      expect(result.prompt).toContain('TypeScript, Go')
      expect(result.prompt).toContain('creative')
      expect(result.prompt).toContain('"About" section')
      expect(result.prompt).toContain('3 short paragraphs')
      expect(result.prompt).toContain('call to action')
    })

    it('should handle missing experience and skills', () => {
      const result = linkedinAboutPrompt('Developer', '', '', 'professional')
      expect(result.prompt).toContain('Not provided')
      expect(result.prompt).toContain('Not provided')
    })
  })

  describe('careerSuggestionsPrompt', () => {
    it('should generate career growth plan prompt', () => {
      const result = careerSuggestionsPrompt('5 years backend', 'AI/ML', 'ML Engineer')

      expect(result).toHaveProperty('system')
      expect(result).toHaveProperty('prompt')
      expect(result.prompt).toContain('5 years backend')
      expect(result.prompt).toContain('AI/ML')
      expect(result.prompt).toContain('ML Engineer')
      expect(result.prompt).toContain('career advisor')
      expect(result.prompt).toContain('next roles')
      expect(result.prompt).toContain('skills to develop')
      expect(result.prompt).toContain('portfolio project ideas')
    })

    it('should handle missing target role', () => {
      const result = careerSuggestionsPrompt('Background', 'Interests')
      expect(result.prompt).toContain('Background')
      expect(result.prompt).toContain('Interests')
      expect(result.prompt).not.toContain('toward the role of')
    })

    it('should handle missing interests', () => {
      const result = careerSuggestionsPrompt('Background', '')
      expect(result.prompt).toContain('Not provided')
    })
  })

  describe('Prompt structure validation', () => {
    const allPrompts = [
      bulletsPrompt('Role', 'Company', 'Desc'),
      summaryPrompt('Role', 'Exp', 'Skills'),
      atsScorePrompt('Resume'),
      linkedinHeadlinePrompt('Role', 'Skills', 'tone'),
      linkedinAboutPrompt('Role', 'Exp', 'Skills', 'tone'),
      careerSuggestionsPrompt('Background', 'Interests', 'Target'),
    ]

    it('should all have system and prompt properties', () => {
      allPrompts.forEach(p => {
        expect(p).toHaveProperty('system')
        expect(p).toHaveProperty('prompt')
        expect(typeof p.system).toBe('string')
        expect(typeof p.prompt).toBe('string')
        expect(p.system.length).toBeGreaterThan(0)
        expect(p.prompt.length).toBeGreaterThan(0)
      })
    })

    it('should not contain unresolved template literals', () => {
      allPrompts.forEach(p => {
        expect(p.prompt).not.toContain('${')
        expect(p.prompt).not.toContain('${{')
      })
    })

    it('should produce reasonably sized prompts', () => {
      allPrompts.forEach(p => {
        expect(p.prompt.length).toBeLessThan(8000)
      })
    })
  })
})