import { ObjectId } from "mongodb";
import { z } from "zod";
import { publicProcedure, router } from "../_index";

export const tasksRouter = router({
    getByList: publicProcedure
        .input(
            z.object({
                listId: z.string(),
            })
        )
        .query(async ({ ctx, input }) => {
            const db = ctx.db.db();
            const tasks = await db
                .collection("tasks")
                .find({ list_id: input.listId })
                .toArray();
            return tasks.map((task) => ({
                ...task,
                _id: task._id.toString(),
            })) as Array<{ _id: string; name: string; list_id: string; createdAt: Date }>;
        }),

    create: publicProcedure
        .input(
            z.object({
                name: z.string().min(1, "Name is required"),
                list_id: z.string().min(1, "List ID is required"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const db = ctx.db.db();
            const result = await db.collection("tasks").insertOne({
                name: input.name,
                list_id: input.list_id,
                createdAt: new Date(),
            });

            return {
                _id: result.insertedId.toString(),
                name: input.name,
                list_id: input.list_id,
                createdAt: new Date(),
            };
        }),

    delete: publicProcedure
        .input(
            z.object({
                id: z.string().refine((val) => ObjectId.isValid(val), {
                    message: "Invalid ID",
                }),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const db = ctx.db.db();
            const result = await db.collection("tasks").deleteOne({
                _id: new ObjectId(input.id),
            });

            return {
                success: true,
                deletedCount: result.deletedCount,
            };
        }),
});
