import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // We can't access localStorage in middleware, but we can check for cookies if we used them.
    // Since we are using localStorage for the token, we can't fully protect routes server-side 
    // without moving to cookies.
    // However, for this implementation, we will rely on client-side protection in AuthContext 
    // and this middleware can just be a placeholder or handle other things.

    // Ideally, we should store the token in a cookie for middleware access.
    // Given the current architecture (localStorage), we'll skip server-side redirection here 
    // and rely on the AuthContext's useEffect to redirect.

    return NextResponse.next();
}

export const config = {
    matcher: '/dashboard/:path*',
};
