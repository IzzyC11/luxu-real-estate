import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  // 1. SI HAY CÓDIGO (Flujo de Servidor / PKCE)
  if (code) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    )

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && data.session) {
      const response = NextResponse.redirect(`${origin}/dashboard`)
      response.cookies.set('sb-access-token', data.session.access_token, { path: '/', httpOnly: true, secure: true })
      response.cookies.set('sb-refresh-token', data.session.refresh_token, { path: '/', httpOnly: true, secure: true })
      return response
    }
  }

  // 2. SI NO HAY CÓDIGO (Pero hay tokens en el Hash #)
  // Devolvemos un HTML mínimo con un script que detecta el fragmento #
  // y lo procesa en el navegador para evitar el error 404/redirección fallida.
  return new NextResponse(
    `<html>
      <head>
        <script>
          // Detectamos si hay tokens en la URL (#access_token=...)
          const hash = window.location.hash;
          if (hash && hash.includes('access_token')) {
            // Si hay tokens, significa que el login fue exitoso pero por flujo implícito
            // Redirigimos al dashboard, el cliente de Supabase los recogerá automáticamente
            window.location.href = '/dashboard' + hash;
          } else {
            // Si no hay nada, entonces sí es un error real
            window.location.href = '/auth/login?error=auth-callback-failed';
          }
        </script>
      </head>
      <body>Redirigiendo...</body>
    </html>`,
    { headers: { 'Content-Type': 'text/html' } }
  )
}
