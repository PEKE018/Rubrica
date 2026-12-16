import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '../data';

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  if (!supabaseConfigured) {
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // OPTIMIZACIÓN: si no hay cookie de sesión Supabase, responder al instante.
  // Supabase SSR usa cookies con nombre sb-<project-ref>-auth-token (y chunks .0, .1...).
  // Evita bloquear cada navegación esperando a un backend lento (6-14s medidos).
  const hasSessionCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith('sb-'));
  if (!hasSessionCookie) {
    return response;
  }

  try {
    const { error } = await supabase.auth.getUser();
    if (error) return response;
  } catch {
    return response;
  }

  return response;
}
