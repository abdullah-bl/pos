import { api } from "@/convex/_generated/api";
import { useUser, useAuth, useSignIn, useSignUp } from "@clerk/clerk-expo";
import { useQuery } from "convex/react";

/**
 * Auth client wrapper for Clerk + Convex
 * Provides a unified interface for authentication operations
 */
export const authClient = {
    /**
     * Hook to get current session with user data
     */
    useSession: () => {
        const { isLoaded, isSignedIn, userId } = useAuth();
        const { user: clerkUser } = useUser();
        const convexUser = useQuery(api.user.current, isSignedIn ? {} : "skip");

        return {
            data: convexUser ? { user: convexUser, clerkUser } : null,
            isPending: !isLoaded || (isSignedIn && convexUser === undefined),
            isAuthenticated: isSignedIn,
            userId,
        };
    },

    /**
     * Get auth actions for sign in/out
     */
    useAuthActions: () => {
        const { signOut } = useAuth();
        const { signIn } = useSignIn();
        const { signUp } = useSignUp();

        return {
            signIn,
            signUp,
            signOut,
        };
    },

    /**
     * Use Clerk's user hook directly
     */
    useUser,

    /**
     * Use Clerk's auth hook directly
     */
    useAuth,

    /**
     * Use Clerk's sign in hook
     */
    useSignIn,

    /**
     * Use Clerk's sign up hook
     */
    useSignUp,
};
