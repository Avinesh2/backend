import { errorHandler } from "../utils/error.js";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const register = async (req, res, next) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return next(errorHandler(400, "Email and password are required"));
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(errorHandler(400, "User already exists"));
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({
            email,
            password: hashedPassword,
        });

        await newUser.save();
        res.status(201).json({
            message: "User registered successfully",
        });
    } catch (err) {
        return next(errorHandler(500, err.message));
    }
};

export const login = async (req, res, next) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.status(200).json({
            access_token: token,
        });
    } catch (err) {
        next(errorHandler(500, err.message));
    }
};
