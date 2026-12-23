import { Router } from "express";
import { getHealthStatus } from "../controllers/health.controller.js";
const router = Router();
router.get("/", getHealthStatus);
var stdin_default = router;
export {
  stdin_default as default
};
