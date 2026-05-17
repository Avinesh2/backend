import { openApiSpec } from "../openapi/spec.js";

export const getOpenApi = (req, res) => {
    res.status(200).json(openApiSpec);
};

export const getAbout = (req, res) => {
    res.status(200).json({
        name: "Avinesh Rathore",
        email: "avineshoffice@gmail.com",
        "my features": {
            "Trash and Restore": "Deleting a note is risky because mistakes are common. Instead of permanent deletion, DELETE /notes/{id} moves notes to trash (soft delete). Users can list trashed notes with GET /notes/trash, restore them with POST /notes/{id}/restore, or permanently remove them with DELETE /notes/{id}/permanent. I chose this over simple flags because it mirrors how real note apps protect users from accidental data loss.",
            "Pinned Notes": "Pin important notes so they stay at the top of your list. I chose this because users often need quick access to a few key notes without searching through everything."
        },
    });
};
