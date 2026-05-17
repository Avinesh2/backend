import { errorHandler } from "../utils/error.js";
import Note from "../models/note.model.js";
import User from "../models/user.model.js";
import { formatNote } from "../utils/formatNote.js";
import { canAccessNote, isNoteOwner, isTrashed } from "../utils/noteAccess.js";

const activeNoteFilter = { deletedAt: null };

export const createNote = async (req, res, next) => {
    const { title, content } = req.body;
    if (!title || !content) {
        return next(errorHandler(400, "Title and content are required"));
    }
    try {
        const note = new Note({
            title,
            content,
            userId: String(req.user.id),
        });
        await note.save();
        res.status(201).json(formatNote(note));
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const updateNote = async (req, res, next) => {
    const note = await Note.findOne({ _id: req.params.id, ...activeNoteFilter });
    if (!note) {
        return next(errorHandler(404, "Note not found"));
    }
    if (!isNoteOwner(note, req.user.id)) {
        return next(errorHandler(403, "You can only update your own notes"));
    }

    const { title, content } = req.body;
    if (!title && !content) {
        return next(errorHandler(400, "Title and content are required"));
    }

    try {
        if (title) note.title = title;
        if (content) note.content = content;
        await note.save();
        res.status(200).json(formatNote(note));
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const getAllNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({
            userId: String(req.user.id),
            ...activeNoteFilter,
        }).sort({ pinned: -1, updatedAt: -1 });
        res.status(200).json(notes.map(formatNote));
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const getTrashNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({
            userId: String(req.user.id),
            deletedAt: { $ne: null },
        }).sort({ deletedAt: -1 });
        res.status(200).json(notes.map((note) => formatNote(note, { includeDeletedAt: true })));
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const getNoteById = async (req, res, next) => {
    const note = await Note.findById(req.params.id);
    if (!note || isTrashed(note)) {
        return next(errorHandler(404, "Note not found"));
    }
    if (!canAccessNote(note, req.user.id)) {
        return next(errorHandler(403, "You do not have access to this note"));
    }
    res.status(200).json(formatNote(note));
};

export const deleteNote = async (req, res, next) => {
    const note = await Note.findOne({ _id: req.params.id, ...activeNoteFilter });
    if (!note) {
        return next(errorHandler(404, "Note not found"));
    }
    if (!isNoteOwner(note, req.user.id)) {
        return next(errorHandler(403, "You can only delete your own notes"));
    }

    try {
        note.deletedAt = new Date();
        await note.save();
        res.status(204).send();
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const restoreNote = async (req, res, next) => {
    const note = await Note.findOne({
        _id: req.params.id,
        userId: String(req.user.id),
        deletedAt: { $ne: null },
    });
    if (!note) {
        return next(errorHandler(404, "Note not found in trash"));
    }

    try {
        note.deletedAt = null;
        await note.save();
        res.status(200).json({
            message: "Note restored successfully",
            ...formatNote(note),
        });
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const permanentlyDeleteNote = async (req, res, next) => {
    const note = await Note.findOne({
        _id: req.params.id,
        userId: String(req.user.id),
        deletedAt: { $ne: null },
    });
    if (!note) {
        return next(errorHandler(404, "Note not found in trash"));
    }

    try {
        await Note.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const shareNote = async (req, res, next) => {
    const { share_with_email } = req.body;
    if (!share_with_email) {
        return next(errorHandler(400, "share_with_email is required"));
    }

    const note = await Note.findOne({ _id: req.params.id, ...activeNoteFilter });
    if (!note) {
        return next(errorHandler(404, "Note not found"));
    }
    if (!isNoteOwner(note, req.user.id)) {
        return next(errorHandler(403, "You can only share your own notes"));
    }

    try {
        const recipient = await User.findOne({ email: share_with_email });
        if (!recipient) {
            return next(errorHandler(404, "User with that email was not found"));
        }

        const recipientId = String(recipient._id);
        if (recipientId === String(req.user.id)) {
            return next(errorHandler(400, "You cannot share a note with yourself"));
        }

        if (!note.sharedWith.includes(recipientId)) {
            note.sharedWith.push(recipientId);
            await note.save();
        }

        res.status(200).json({
            message: "Note shared successfully",
        });
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const togglePin = async (req, res, next) => {
    const note = await Note.findOne({ _id: req.params.id, ...activeNoteFilter });
    if (!note) {
        return next(errorHandler(404, "Note not found"));
    }
    if (!isNoteOwner(note, req.user.id)) {
        return next(errorHandler(403, "You can only pin your own notes"));
    }

    const { pinned } = req.body;
    if (typeof pinned !== "boolean") {
        return next(errorHandler(400, "pinned must be a boolean"));
    }

    try {
        note.pinned = pinned;
        await note.save();
        res.status(200).json(formatNote(note));
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};
