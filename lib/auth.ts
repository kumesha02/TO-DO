import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "sqlite"
    }),
    emailAndPassword: {
        enabled: true,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    // Add user schema to include our custom role field
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "USER",
                input: true, // Allow role to be set during registration
            },
        },
    },
});

export type Session = typeof auth.$Infer.Session;
