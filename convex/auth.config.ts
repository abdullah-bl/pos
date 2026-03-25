import { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      // Replace with your Clerk Issuer URL from the "convex" JWT template
      // or use process.env.CLERK_JWT_ISSUER_DOMAIN and set it in Convex Dashboard
      // Format: https://<your-app>.clerk.accounts.dev (dev) or https://clerk.<your-domain>.com (prod)
      // domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      domain: process.env.CLERK_FRONTEND_API_URL!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
