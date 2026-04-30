import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { NextResponse } from "next/server"
import type { Session } from "next-auth"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// API Response Helpers
export function createErrorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status }
  )
}

export function createSuccessResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

// Authorization Helpers
export function requireRole(session: Session["user"], allowedRoles: string[]) {
  const userRole = (session as unknown as Record<string, unknown>)?.role as string | undefined
  
  if (!userRole || !allowedRoles.includes(userRole)) {
    return createErrorResponse("Forbidden: Insufficient permissions", 403)
  }
  
  return null
}

export function isPaginationValid(page: number, limit: number) {
  return page > 0 && limit > 0 && limit <= 100
}
