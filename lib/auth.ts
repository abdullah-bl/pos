import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { anonymous, emailOTP } from "better-auth/plugins";

import { client } from "./db";
import { getEmailTemplate, resend } from "./email";

const db = client.db();


export const auth = betterAuth({
    plugins: [
        expo(),
        emailOTP({
            async sendVerificationOTP({ email, otp, type }) {
                const subjects = {
                    "sign-in": "Your ShaSha sign-in code",
                    "email-verification": "Verify your ShaSha account",
                    "forget-password": "Reset your ShaSha password",
                };

                try {
                    const { data, error } = await resend.emails.send({
                        from: process.env.RESEND_FROM_EMAIL!,
                        to: email,
                        subject: subjects[type],
                        html: getEmailTemplate(otp, type),
                    });

                    if (error) {
                        console.error("Failed to send OTP email:", error);
                        throw new Error("Failed to send verification email");
                    }

                    console.log(`OTP email sent to ${email} (${type}):`, data?.id);
                } catch (err) {
                    console.error("Email sending error:", err);
                    // In development, log the OTP for testing
                    if (process.env.NODE_ENV === "development") {
                        console.log(`[DEV] OTP for ${email}: ${otp}`);
                    }
                    throw err;
                }
            },
            otpLength: 6,
            expiresIn: 600, // 10 minutes
        }),
        anonymous(),
    ],
    database: mongodbAdapter(db),
    emailAndPassword: {
        enabled: true,
    },
    advanced: {
        database: {
            // Use UUIDs for all tables - MongoDB ObjectIDs cause issues with better-auth
            generateId: () => crypto.randomUUID(),
        },
    },
    trustedOrigins: [
        "expo-app://*",
        "shashaapp://*",
        ...(process.env.NODE_ENV === "development"
            ? [
                "exp://*/*",
                "http://localhost:*",
                "http://127.0.0.1:*",
                "exp://localhost:*/*",
                "http://192.168.8.*:*/*",
                `${process.env.EXPO_PUBLIC_BETTER_AUTH_URL?.replace("https://", "http://")}/*`,
            ]
            : []),
    ],
});
