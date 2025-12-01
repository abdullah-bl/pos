import { router } from "./_index";
import { devicesRouter } from "./routers/devices";
import { screensRouter } from "./routers/screens";

export const appRouter = router({
    devices: devicesRouter,
    screens: screensRouter,
});

export type AppRouter = typeof appRouter;
