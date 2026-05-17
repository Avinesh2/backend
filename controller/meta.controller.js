import { openApiSpec } from "../openapi/spec.js";

export const getOpenApi = (req, res) => {
    res.status(200).json(openApiSpec);
};

export const getAbout = (req, res) => {
    res.status(200).json({
        name: "Avinesh Rathore",
        email: "avineshoffice@gmail.com",
        "my features": {
            "Pinned Notes": "Pin important notes so they stay at the top of your list. I chose this because users often need quick access to a few key notes without searching through everything.",
        },
    });
};
