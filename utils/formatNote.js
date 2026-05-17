export const formatNote = (note, { includeDeletedAt = false } = {}) => ({
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
    pinned: Boolean(note.pinned),
    ...(includeDeletedAt && note.deletedAt && { deleted_at: note.deletedAt }),
});
