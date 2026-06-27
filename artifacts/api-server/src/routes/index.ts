import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ticketsRouter from "./tickets";
import assetsRouter from "./assets";
import incidentsRouter from "./incidents";
import networkScansRouter from "./network_scans";
import dashboardRouter from "./dashboard";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ticketsRouter);
router.use(assetsRouter);
router.use(incidentsRouter);
router.use(networkScansRouter);
router.use(dashboardRouter);
router.use(aiRouter);

export default router;
