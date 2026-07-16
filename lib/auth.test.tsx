import { describe, it, expect, vi } from 'vitest'
import { signInWithGoogle, signInWithGitHub, signUpWithEmail, signInWithEmail, signOut } from './auth'
import { supabase } from './supabase'

// Mock the supabase client
vi.mock('./supabase', () => ({
  supabase: {
    auth: {
      signInWithOAuth: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn()
    }
  }
}))

describe('Auth Utilities', () => {
  it('signInWithGoogle should call supabase.auth.signInWithOAuth with google provider', async () => {
    const mockResponse = { data: {}, error: null }
    vi.mocked(supabase.auth.signInWithOAuth).mockResolvedValue(mockResponse as any)

    await signInWithGoogle()

    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: expect.any(String)
      }
    })
  })

  it('signInWithGitHub should call supabase.auth.signInWithOAuth with github provider', async () => {
    const mockResponse = { data: {}, error: null }
    vi.mocked(supabase.auth.signInWithOAuth).mockResolvedValue(mockResponse as any)

    await signInWithGitHub()

    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: {
        redirectTo: expect.any(String)
      }
    })
  })

  it('signUpWithEmail should call supabase.auth.signUp with correct arguments', async () => {
    const mockResponse = { data: { user: { id: '123' } }, error: null }
    vi.mocked(supabase.auth.signUp).mockResolvedValue(mockResponse as any)

    const email = 'test@example.com'
    const password = 'password123'
    const name = 'Test User'

    const result = await signUpWithEmail(email, password, name)

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    })
    expect(result).toEqual(mockResponse.data)
  })

  it('signInWithEmail should call supabase.auth.signInWithPassword with correct arguments', async () => {
    const mockResponse = { data: { user: { id: '123' } }, error: null }
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue(mockResponse as any)

    const email = 'test@example.com'
    const password = 'password123'

    const result = await signInWithEmail(email, password)

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email,
      password
    })
    expect(result).toEqual(mockResponse.data)
  })

  it('signOut should call supabase.auth.signOut', async () => {
    vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null } as any)

    await signOut()

    expect(supabase.auth.signOut).toHaveBeenCalled()
  })
})
