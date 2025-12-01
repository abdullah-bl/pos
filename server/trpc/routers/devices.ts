import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "../_index";

const generatePairingCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}



export const devicesRouter = router({

    getByCode: publicProcedure
        .input(z.object({
            code: z.string(),
        }))
        .query(async ({ ctx, input }) => {
            const db = ctx.db.db();
            try {
                const device = await db.collection("device").findOne({ code: input.code });
                if (!device) {
                    throw new TRPCError({ code: "NOT_FOUND", message: "Device not found" });
                }
                return device;
            } catch (error) {
                console.error(error);
                throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get device by code", cause: error });
            }
        }),

    register: publicProcedure
        .input(
            z.object({
                info: z.object({
                    location: z.object({
                        latitude: z.number().optional(),
                        longitude: z.number().optional(),
                    }),
                    ip: z.string().optional(),
                    screenWidth: z.number().optional(),
                    screenHeight: z.number().optional(),
                    screenDensity: z.number().optional(),
                }),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const db = ctx.db.db();
            try {
                const code = generatePairingCode();

                const result = await db.collection("device").insertOne({
                    token: crypto.randomUUID(),
                    screenId: "",
                    code: code,
                    status: "pending",
                    info: input.info,
                    lastPing: new Date(),
                    createdAt: new Date(),
                });

                return {
                    _id: result.insertedId.toString(),
                    token: result.insertedId.toString(),
                    code: code,
                    status: "pending",
                    info: input.info,
                    lastPing: new Date(),
                    createdAt: new Date(),
                };

            } catch (error) {
                console.error(error);
                throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to register device", cause: error });
            }

        }),
});
