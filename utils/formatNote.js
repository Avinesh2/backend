export const formatNote = (note) => ({
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
    pinned: Boolean(note.pinned),
});
