import express from "express";
import { getAbout, getOpenApi } from "../controller/meta.controller.js";

const router = express.Router();

router.get("/about", getAbout);
router.get("/openapi.json", getOpenApi);

export default router;
