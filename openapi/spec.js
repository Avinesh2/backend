const noteSchema = {
    type: "object",
    properties: {
        id: { type: "string" },
        title: { type: "string" },
        content: { type: "string" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" },
        pinned: { type: "boolean", description: "Custom feature: true when note is pinned; pinned notes are sorted first in GET /notes" },
        deleted_at: { type: "string", format: "date-time", description: "Present only on notes in trash (GET /notes/trash)" },
    },
};

const bearerAuth = {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
};

export const openApiSpec = {
    openapi: "3.0.3",
    info: {
        title: "Assignment Notes API",
        version: "1.0.0",
        description: "REST API for user registration, authentication, and note management. Custom features: Trash & Restore (soft delete, list trash, restore, permanent delete) and Pinned Notes (pin/unpin via PATCH /notes/{id}/pin; pinned notes appear first in GET /notes).",
    },
    servers: [
        { url: "/", description: "Current host" },
    ],
    paths: {
        "/register": {
            post: {
                summary: "Register a new user",
                tags: ["Auth"],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password"],
                                properties: {
                                    email: { type: "string", format: "email" },
                                    password: { type: "string", format: "password" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "User created",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string", example: "User registered successfully" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/login": {
            post: {
                summary: "Authenticate user",
                tags: ["Auth"],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password"],
                                properties: {
                                    email: { type: "string", format: "email" },
                                    password: { type: "string", format: "password" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Login successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        access_token: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "401": {
                        description: "Invalid credentials",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string", example: "Invalid email or password" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/notes": {
            get: {
                summary: "Get all notes for the authenticated user",
                description: "Returns active (non-trashed) notes. Pinned notes appear first (custom feature).",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                responses: {
                    "200": {
                        description: "List of notes (pinned first, then by most recently updated)",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: noteSchema,
                                },
                            },
                        },
                    },
                },
            },
            post: {
                summary: "Create a new note",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "content"],
                                properties: {
                                    title: { type: "string" },
                                    content: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "Note created",
                        content: {
                            "application/json": {
                                schema: noteSchema,
                            },
                        },
                    },
                },
            },
        },
        "/notes/trash": {
            get: {
                summary: "List trashed notes (custom feature: Trash & Restore)",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                responses: {
                    "200": {
                        description: "Notes in trash, sorted by most recently deleted",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: noteSchema,
                                },
                            },
                        },
                    },
                },
            },
        },
        "/notes/{id}": {
            get: {
                summary: "Get a specific note by ID",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "200": {
                        description: "Note details",
                        content: {
                            "application/json": {
                                schema: noteSchema,
                            },
                        },
                    },
                },
            },
            put: {
                summary: "Update an existing note",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "content"],
                                properties: {
                                    title: { type: "string" },
                                    content: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Note updated",
                        content: {
                            "application/json": {
                                schema: noteSchema,
                            },
                        },
                    },
                },
            },
            delete: {
                summary: "Move a note to trash (custom feature: Trash & Restore)",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "204": { description: "Note moved to trash" },
                },
            },
        },
        "/notes/{id}/restore": {
            post: {
                summary: "Restore a note from trash (custom feature: Trash & Restore)",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "200": {
                        description: "Note restored",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string", example: "Note restored successfully" },
                                        id: { type: "string" },
                                        title: { type: "string" },
                                        content: { type: "string" },
                                        created_at: { type: "string", format: "date-time" },
                                        updated_at: { type: "string", format: "date-time" },
                                        pinned: { type: "boolean" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/notes/{id}/permanent": {
            delete: {
                summary: "Permanently delete a trashed note (custom feature: Trash & Restore)",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "204": { description: "Note permanently deleted" },
                },
            },
        },
        "/notes/{id}/share": {
            post: {
                summary: "Share a note with another user",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["share_with_email"],
                                properties: {
                                    share_with_email: { type: "string", format: "email" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Note shared",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string", example: "Note shared successfully" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/notes/{id}/pin": {
            patch: {
                summary: "Pin or unpin a note (custom feature: Pinned Notes)",
                description: "Set pinned to true to keep the note at the top of GET /notes, or false to unpin.",
                tags: ["Notes"],
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string" } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["pinned"],
                                properties: {
                                    pinned: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Pin state updated",
                        content: {
                            "application/json": {
                                schema: noteSchema,
                            },
                        },
                    },
                },
            },
        },
        "/about": {
            get: {
                summary: "About the API author",
                tags: ["Meta"],
                responses: {
                    "200": {
                        description: "Author information and custom features",
                    },
                },
            },
        },
        "/openapi.json": {
            get: {
                summary: "OpenAPI specification",
                tags: ["Meta"],
                responses: {
                    "200": {
                        description: "OpenAPI 3.0 document",
                    },
                },
            },
        },
    },
    components: {
        securitySchemes: {
            bearerAuth,
        },
    },
};
