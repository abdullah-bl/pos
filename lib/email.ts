import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY!);

export const getEmailTemplate = (otp: string, type: "sign-in" | "email-verification" | "forget-password") => {
    const titles = {
        "sign-in": "Sign in to ShaSha",
        "email-verification": "Verify your email",
        "forget-password": "Reset your password",
    };

    const descriptions = {
        "sign-in": "Use this code to sign in to your ShaSha account.",
        "email-verification": "Use this code to verify your email and complete your registration.",
        "forget-password": "Use this code to reset your password.",
    };

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${titles[type]}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="width: 100%; max-width: 400px; border-collapse: collapse;">
                    <!-- Logo -->
                    <tr>
                        <td align="center" style="padding-bottom: 32px;">
                            <h1 style="margin: 0; font-size: 28px; font-weight: 900; color: #000000; letter-spacing: -0.5px;">
                                ShaSha
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Main Card -->
                    <tr>
                        <td style="background-color: #ffffff; border-radius: 16px; padding: 40px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
                            <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                <!-- Title -->
                                <tr>
                                    <td align="center" style="padding-bottom: 16px;">
                                        <h2 style="margin: 0; font-size: 22px; font-weight: 700; color: #18181b;">
                                            ${titles[type]}
                                        </h2>
                                    </td>
                                </tr>
                                
                                <!-- Description -->
                                <tr>
                                    <td align="center" style="padding-bottom: 32px;">
                                        <p style="margin: 0; font-size: 15px; color: #71717a; line-height: 1.5;">
                                            ${descriptions[type]}
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- OTP Code -->
                                <tr>
                                    <td align="center" style="padding-bottom: 32px;">
                                        <div style="background-color: #f4f4f5; border-radius: 12px; padding: 20px 24px; display: inline-block;">
                                            <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #18181b; font-family: 'SF Mono', 'Fira Code', monospace;">
                                                ${otp}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Expiry Notice -->
                                <tr>
                                    <td align="center">
                                        <p style="margin: 0; font-size: 13px; color: #a1a1aa;">
                                            This code expires in <strong style="color: #71717a;">10 minutes</strong>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding-top: 32px;">
                            <p style="margin: 0 0 8px 0; font-size: 13px; color: #a1a1aa;">
                                If you didn't request this code, you can safely ignore this email.
                            </p>
                            <p style="margin: 0; font-size: 12px; color: #d4d4d8;">
                                © ${new Date().getFullYear()} ShaSha. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
`;
};