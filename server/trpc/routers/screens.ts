import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "../_index";



export const screensRouter = router({

    create: publicProcedure
        .input(z.object({
            name: z.string().min(1, "Name is required"),
            pairingCode: z.string().min(1, "Pairing code is required"),
        }))
        .mutation(async ({ ctx, input }) => {
            const db = ctx.db.db();
            try {

                // get device by pairing code
                const device = await db.collection("device").findOne({ code: input.pairingCode });
                if (!device || device.screenId) {
                    throw new TRPCError({ code: "NOT_FOUND", message: "Device not found or already paired" });
                }

                // create screen
                const screen = await db.collection("screen").insertOne({
                    name: input.name,
                    deviceId: device._id,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });

                return {
                    _id: screen.insertedId.toString(),
                    name: input.name,
                    deviceId: device._id,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
            } catch (error) {
                console.error(error);
                throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create screen", cause: error });
            }
        }),

});
