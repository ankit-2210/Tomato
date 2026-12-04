import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

export const validate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: errors.array().map((error) => ({
                field: "path" in error ? error.path : undefined,
                message: error.msg,
            })),
        });
    }

    next();
};