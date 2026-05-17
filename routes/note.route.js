import express from "express";
import { verifyToken } from "../utils/verifyUser.js";
import {
    createNote,
    updateNote,
    getAllNotes,
    getNoteById,
    deleteNote,
    shareNote,
    togglePin,
} from "../controller/note.controller.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", createNote);
router.get("/", getAllNotes);
router.post("/:id/share", shareNote);
router.patch("/:id/pin", togglePin);
router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
