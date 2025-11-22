


import NextAuth from "next-auth"
import CredentialProvider from "next-auth/providers/credentials"
import UserModel from "./utils/models/User"
import bcrypt from "bcryptjs"
import DBConnection from "./utils/config/db"
import { NEXTAUTH_SECRET, NEXTAUTH_URL, validateConfig } from "./utils/config/environment.js"
import { verifyPassword, AccountLockout } from "./utils/security/passwordSecurity"
import { loginRateLimit, ipBlocklist, sessionSecurity, sanitizeInput } from "./utils/security/rateLimiting"

// Validate configuration
validateConfig();

// Debug environment variables
// Initialize security components
const accountLockout = new AccountLockout(5, 15 * 60 * 1000); // 5 attempts, 15 min lockout

console.log("NextAuth Config - NEXTAUTH_SECRET:", NEXTAUTH_SECRET ? "Set" : "NOT SET");
console.log("NextAuth Config - NEXTAUTH_URL:", NEXTAUTH_URL ? "Set" : "NOT SET");

export const {auth, signIn, signOut, handlers:{GET,POST}} = NextAuth({
    providers: [
        CredentialProvider({
            name: 'credentials',
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials, req) {
                try {
                    // Sanitize inputs
                    const email = sanitizeInput(credentials?.email);
                    const password = credentials?.password;
                    
                    console.log("🔐 Auth attempt for email:", email);
                    
                    // Get client IP for rate limiting
                    const clientIP = req?.headers?.['x-forwarded-for'] || 
                                   req?.headers?.['x-real-ip'] || 
                                   req?.connection?.remoteAddress || 
                                   'unknown';
                    
                    // Check rate limiting
                    const rateLimitResult = await loginRateLimit(req, email);
                    if (!rateLimitResult.allowed) {
                        console.log("🚫 Rate limit exceeded for:", email);
                        ipBlocklist.recordSuspiciousActivity(clientIP, 'Rate limit exceeded');
                        return null;
                    }
                    
                    // Check if IP is blocked
                    if (ipBlocklist.isIPBlocked(clientIP)) {
                        console.log("🚫 IP blocked:", clientIP);
                        return null;
                    }
                    
                    // Check account lockout
                    if (await accountLockout.isAccountLocked(email)) {
                        console.log("🚫 Account locked:", email);
                        return null;
                    }
                    
                    // Check for hardcoded admin user first
                    if (email === 'admin@hvc.com' && password === 'admin123') {
                        console.log("✅ Admin login successful via NextAuth");
                        await accountLockout.clearFailedAttempts(email);
                        return {
                            id: "admin-001",
                            name: "Admin User",
                            email: "admin@hvc.com",
                            role: "admin"
                        };
                    }

                    console.log("🔍 Checking database for user:", email);
                    
                    // Ensure database connection before using UserModel
                    try {
                        await DBConnection();
                        console.log("✅ Database connected successfully");
                    } catch (dbError) {
                        console.error("❌ Database connection failed:", dbError);
                        // Record failed attempt
                        await accountLockout.recordFailedAttempt(email);
                        ipBlocklist.recordSuspiciousActivity(clientIP, 'Database connection failed');
                        return null;
                    }
                    
                    const user = await UserModel.findOne({email: email})
                    console.log("🔍 User found:", user ? "YES" : "NO");
                    
                    if(!user){
                        console.log("❌ User not found in database");
                        await accountLockout.recordFailedAttempt(email);
                        ipBlocklist.recordSuspiciousActivity(clientIP, 'User not found');
                        return null;
                    }
                    
                    // Check if user is deactivated
                    if(user.status === 'deactivated'){
                        console.log("❌ Login blocked: User is deactivated");
                        await accountLockout.recordFailedAttempt(email);
                        ipBlocklist.recordSuspiciousActivity(clientIP, 'Deactivated account access attempt');
                        return null;
                    }
                    
                    console.log("🔐 Comparing passwords...");
                    // Compare password with hashed password using enhanced security
                    const isPasswordValid = await verifyPassword(password, user.password);
                    console.log("🔐 Password valid:", isPasswordValid ? "YES" : "NO");
                    
                    if(!isPasswordValid){
                        console.log("❌ Password validation failed");
                        await accountLockout.recordFailedAttempt(email);
                        ipBlocklist.recordSuspiciousActivity(clientIP, 'Invalid password');
                        return null;
                    }   

                    // Clear failed attempts on successful login
                    await accountLockout.clearFailedAttempts(email);
                    
                    console.log("✅ User authenticated successfully:", user.email);
                    return {
                        id: user._id.toString(),
                        name: user.username,
                        email: user.email,
                        role: user.role,
                        status: user.status
                    }
                } catch (error) {
                    console.error("❌ Auth error:", error)
                    // Return null instead of throwing error to allow graceful fallback
                    return null;
                }
            }
        })
    ],
    secret: NEXTAUTH_SECRET || "fallback-secret-key-for-development",
    pages: {
        signIn: '/login',
        error: '/login' 
    },
    session: {
        strategy: "jwt",
        maxAge: 24 * 60 * 60, // 24 hours
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.userId = user.id;
                token.username = user.name;
                token.role = user.role;
                token.email = user.email;
            }
            return token
        },
        async session({ session, token }) {
            if (token) {
                session.user = {
                    ...session.user,
                    id: token.userId,
                    username: token.username,
                    role: token.role,
                    email: token.email
                };
            }
            return session
        }
    },
    debug: process.env.NODE_ENV === 'development',
})

