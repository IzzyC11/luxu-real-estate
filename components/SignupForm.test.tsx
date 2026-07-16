import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { SignupForm } from './SignupForm'
import { signInWithGoogle, signInWithGitHub, signUpWithEmail } from '@/lib/auth'

// Mock the auth functions
vi.mock('@/lib/auth', () => ({
  signInWithGoogle: vi.fn(),
  signInWithGitHub: vi.fn(),
  signUpWithEmail: vi.fn()
}))

// Mock next/navigation
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}))

describe('SignupForm', () => {
  it('should render the signup form', () => {
    render(<SignupForm />)
    expect(screen.getByText(/Create Account/i)).toBeDefined()
    expect(screen.getByText(/Join the elite world of LuxeEstate/i)).toBeDefined()
  })

  it('should call signInWithGoogle when Google button is clicked', () => {
    render(<SignupForm />)
    const googleButton = screen.getByRole('button', { name: /Sign up with Google/i })
    fireEvent.click(googleButton)
    expect(signInWithGoogle).toHaveBeenCalled()
  })

  it('should call signInWithGitHub when GitHub button is clicked', () => {
    render(<SignupForm />)
    const githubButton = screen.getByRole('button', { name: /Sign up with GitHub/i })
    fireEvent.click(githubButton)
    expect(signInWithGitHub).toHaveBeenCalled()
  })

  it('should call signUpWithEmail and redirect to dashboard when signup succeeds with session', async () => {
    vi.mocked(signUpWithEmail).mockResolvedValue({ session: {} } as any)
    render(<SignupForm />)

    const nameInput = screen.getByLabelText(/Full Name/i)
    const emailInput = screen.getByLabelText(/Email Address/i)
    const passwordInput = screen.getByLabelText(/Password/i)
    const submitButton = screen.getByRole('button', { name: /Create Elite Account/i })

    fireEvent.change(nameInput, { target: { value: 'John Doe' } })
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)

    expect(signUpWithEmail).toHaveBeenCalledWith('john@example.com', 'password123', 'John Doe')
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('should show success message when signup succeeds but no session is returned', async () => {
    vi.mocked(signUpWithEmail).mockResolvedValue({ session: null } as any)
    render(<SignupForm />)

    const nameInput = screen.getByLabelText(/Full Name/i)
    const emailInput = screen.getByLabelText(/Email Address/i)
    const passwordInput = screen.getByLabelText(/Password/i)
    const submitButton = screen.getByRole('button', { name: /Create Elite Account/i })

    fireEvent.change(nameInput, { target: { value: 'John Doe' } })
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)

    expect(signUpWithEmail).toHaveBeenCalledWith('john@example.com', 'password123', 'John Doe')
    await waitFor(() => {
      expect(screen.getByText(/Check Your Email/i)).toBeDefined()
      expect(screen.getByText(/We have sent a verification link/i)).toBeDefined()
    })
  })
})
