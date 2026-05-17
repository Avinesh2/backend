export const isNoteOwner = (note, userId) =>
    String(note.userId) === String(userId);

export const isNoteSharedWith = (note, userId) =>
    note.sharedWith?.some((id) => String(id) === String(userId));

export const canAccessNote = (note, userId) =>
    isNoteOwner(note, userId) || isNoteSharedWith(note, userId);

export const isTrashed = (note) => note.deletedAt != null;
