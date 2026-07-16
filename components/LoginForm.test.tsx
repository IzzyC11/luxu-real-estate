import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { LoginForm } from './LoginForm'
import { signInWithGoogle, signInWithGitHub, signInWithEmail } from '@/lib/auth'

// Mock the auth functions
vi.mock('@/lib/auth', () => ({
  signInWithGoogle: vi.fn(),
  signInWithGitHub: vi.fn(),
  signInWithEmail: vi.fn()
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

describe('LoginForm', () => {
  it('should render the login form', () => {
    render(<LoginForm />)
    expect(screen.getByText(/Welcome Back/i)).toBeDefined()
    expect(screen.getByText(/Sign in to your account/i)).toBeDefined()
  })

  it('should call signInWithGoogle when Google button is clicked', () => {
    render(<LoginForm />)
    const googleButton = screen.getByRole('button', { name: /Continue with Google/i })
    fireEvent.click(googleButton)
    expect(signInWithGoogle).toHaveBeenCalled()
  })

  it('should call signInWithGitHub when GitHub button is clicked', () => {
    render(<LoginForm />)
    const githubButton = screen.getByRole('button', { name: /Continue with GitHub/i })
    fireEvent.click(githubButton)
    expect(signInWithGitHub).toHaveBeenCalled()
  })

  it('should call signInWithEmail and redirect to dashboard when form is submitted successfully', async () => {
    vi.mocked(signInWithEmail).mockResolvedValue({} as any)
    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/Email Address/i)
    const passwordInput = screen.getByLabelText(/Password/i)
    const submitButton = screen.getByRole('button', { name: /Sign In/i })

    fireEvent.change(emailInput, { target: { value: 'user@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)

    expect(signInWithEmail).toHaveBeenCalledWith('user@example.com', 'password123')
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })
  })
})
