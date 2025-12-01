import { publicProcedure, router } from "../_index";

export const healthRouter = router({
    get: publicProcedure.query(async ({ ctx }) => {
        const db = ctx.db.db();
        const health = await db.collection("health").find({}).toArray();
        return {
            health,
        };
    }),

    upsert: publicProcedure.mutation(async ({ ctx }) => {
        const db = ctx.db.db();
        await db.collection("health").insertOne({
            name: "health-check",
            value: "healthy",
            datetime: new Date().toISOString(),
        });

        return {
            success: true,
        };
    }),
});
