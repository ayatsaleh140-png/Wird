import { Router, type IRouter } from "express";
import healthRouter from "./health";
import wirdSyncRouter from "./wirdSync";

const router: IRouter = Router();

router.use(healthRouter);
router.use(wirdSyncRouter);

export default router;
