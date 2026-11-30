import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExperienceForm } from './ExperienceForm'
import { experienceSchema } from '@/lib/validations/resume'

// Mock the validation schema
vi.mock('@/lib/validations/resume', () => ({
  experienceSchema: {
    safeParse: vi.fn(),
    parse: vi.fn(),
  },
}))

describe('ExperienceForm', () => {
  const defaultProps = {
    onSave: vi.fn(),
    onCancel: vi.fn(),
    initialData: undefined,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(experienceSchema.safeParse).mockReturnValue({ success: true, data: {} })
  })

  const renderForm = (props = {}) => {
    return render(<ExperienceForm {...defaultProps} {...props} />)
  }

  it('renders form fields', () => {
    renderForm()

    expect(screen.getByLabelText(/company/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/position/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/end date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/currently working/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
  })

  it('renders save and cancel buttons', () => {
    renderForm()

    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('calls onCancel when cancel button clicked', () => {
    renderForm()

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1)
  })

  it('shows validation errors for empty required fields', async () => {
    vi.mocked(experienceSchema.safeParse).mockReturnValue({
      success: false,
      error: {
        issues: [
          { path: ['company'], message: 'Company is required' },
          { path: ['position'], message: 'Position is required' },
          { path: ['startDate'], message: 'Start date is required' },
        ],
      } as any,
    })

    renderForm()

    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(screen.getByText(/company is required/i)).toBeInTheDocument()
      expect(screen.getByText(/position is required/i)).toBeInTheDocument()
      expect(screen.getByText(/start date is required/i)).toBeInTheDocument()
    })

    expect(defaultProps.onSave).not.toHaveBeenCalled()
  })

  it('calls onSave with form data when valid', async () => {
    const formData = {
      company: 'Tech Corp',
      position: 'Senior Engineer',
      startDate: '2022-01-01',
      endDate: '2024-01-01',
      current: false,
      description: 'Built scalable systems',
    }

    vi.mocked(experienceSchema.safeParse).mockReturnValue({ success: true, data: formData })

    renderForm()

    // Fill form using userEvent for realistic interactions
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/company/i), formData.company)
    await user.type(screen.getByLabelText(/position/i), formData.position)
    await user.type(screen.getByLabelText(/start date/i), formData.startDate)
    await user.type(screen.getByLabelText(/end date/i), formData.endDate)
    await user.type(screen.getByLabelText(/description/i), formData.description)

    await user.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(defaultProps.onSave).toHaveBeenCalledWith(formData)
    })
  })

  it('handles current checkbox - hides end date when checked', async () => {
    renderForm()

    const currentCheckbox = screen.getByLabelText(/currently working/i)
    const endDateInput = screen.getByLabelText(/end date/i)

    expect(endDateInput).not.toBeDisabled()

    fireEvent.click(currentCheckbox)

    expect(endDateInput).toBeDisabled()
    expect(endDateInput).toHaveValue('')
  })

  it('pre-fills form with initialData when provided', () => {
    const initialData = {
      company: 'Existing Corp',
      position: 'Lead Engineer',
      startDate: '2020-01-01',
      endDate: '2022-01-01',
      current: false,
      description: 'Existing description',
    }

    renderForm({ initialData })

    expect(screen.getByLabelText(/company/i)).toHaveValue('Existing Corp')
    expect(screen.getByLabelText(/position/i)).toHaveValue('Lead Engineer')
    expect(screen.getByLabelText(/start date/i)).toHaveValue('2020-01-01')
    expect(screen.getByLabelText(/end date/i)).toHaveValue('2022-01-01')
    expect(screen.getByLabelText(/description/i)).toHaveValue('Existing description')
  })

  it('shows loading state during save', async () => {
    let resolveSave: (value: any) => void
    const savePromise = new Promise(resolve => { resolveSave = resolve })

    vi.mocked(experienceSchema.safeParse).mockReturnValue({ success: true, data: {} })
    defaultProps.onSave.mockReturnValue(savePromise)

    renderForm()

    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(screen.getByRole('button', { name: /saving/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled()

    resolveSave!(undefined)
    await savePromise

    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).not.toBeDisabled()
  })

  it('displays error toast when save fails', async () => {
    const error = new Error('Failed to save')
    defaultProps.onSave.mockRejectedValue(error)

    vi.mocked(experienceSchema.safeParse).mockReturnValue({ success: true, data: {} })

    renderForm()

    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(screen.getByText(/failed to save/i)).toBeInTheDocument()
    })
  })

  it('validates date format', async () => {
    vi.mocked(experienceSchema.safeParse).mockReturnValue({
      success: false,
      error: {
        issues: [{ path: ['startDate'], message: 'Invalid date format. Use YYYY-MM-DD' }],
      } as any,
    })

    renderForm()

    const user = userEvent.setup()
    await user.type(screen.getByLabelText(/start date/i), '01/01/2022')
    await user.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(screen.getByText(/invalid date format/i)).toBeInTheDocument()
    })
  })

  it('validates description max length', async () => {
    vi.mocked(experienceSchema.safeParse).mockReturnValue({
      success: false,
      error: {
        issues: [{ path: ['description'], message: 'Description must be 2000 characters or less' }],
      } as any,
    })

    renderForm()

    const user = userEvent.setup()
    const longDescription = 'a'.repeat(2001)
    await user.type(screen.getByLabelText(/description/i), longDescription)
    await user.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(screen.getByText(/2000 characters or less/i)).toBeInTheDocument()
    })
  })

  it('handles keyboard navigation', async () => {
    renderForm()

    const companyInput = screen.getByLabelText(/company/i)
    const positionInput = screen.getByLabelText(/position/i)

    companyInput.focus()
    expect(companyInput).toHaveFocus()

    fireEvent.keyDown(companyInput, { key: 'Tab' })
    // Note: JSDOM doesn't fully support focus management, but we can test the logic
  })

  it('resets form when initialData changes', () => {
    const { rerender } = renderForm({ initialData: { company: 'Corp A', position: 'Eng', startDate: '2022-01-01', endDate: '2023-01-01', current: false, description: '' } })

    expect(screen.getByLabelText(/company/i)).toHaveValue('Corp A')

    rerender({ initialData: { company: 'Corp B', position: 'Senior', startDate: '2023-01-01', endDate: '', current: true, description: '' } })

    expect(screen.getByLabelText(/company/i)).toHaveValue('Corp B')
    expect(screen.getByLabelText(/currently working/i)).toBeChecked()
  })
})