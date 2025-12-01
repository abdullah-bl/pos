import { z } from "zod";
import { publicProcedure, router } from "../_index";

export const listsRouter = router({
    getAll: publicProcedure.query(async ({ ctx }) => {
        const db = ctx.db.db();
        const lists = await db.collection("lists").find({}).toArray();
        return lists.map((list) => ({
            ...list,
            _id: list._id.toString(),
        })) as Array<{ _id: string; name: string; createdAt: Date }>;
    }),

    create: publicProcedure
        .input(
            z.object({
                name: z.string().min(1, "Name is required"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const db = ctx.db.db();
            const result = await db.collection("lists").insertOne({
                name: input.name,
                createdAt: new Date(),
            });

            return {
                _id: result.insertedId.toString(),
                name: input.name,
                createdAt: new Date(),
            };
        }),
});
