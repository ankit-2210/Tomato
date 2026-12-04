import { body, param } from "express-validator";

const phoneRegex = /^[6-9]\d{9}$/;
const postalCodeRegex = /^\d{6}$/;

export const createAddressValidator = [
    body("label")
        .optional()
        .isIn(["HOME", "WORK", "OTHER"])
        .withMessage("Label must be HOME, WORK or OTHER."),

    body("fullName")
        .trim()
        .notEmpty()
        .withMessage("Full name is required.")
        .isLength({ min: 2, max: 100 })
        .withMessage("Full name must be between 2 and 100 characters."),

    body("phone")
        .trim()
        .matches(phoneRegex)
        .withMessage("Enter a valid 10-digit Indian mobile number."),

    body("addressLine1")
        .trim()
        .notEmpty()
        .withMessage("Address line 1 is required.")
        .isLength({ max: 200 })
        .withMessage("Address line 1 cannot exceed 200 characters."),

    body("addressLine2")
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage("Address line 2 cannot exceed 200 characters."),

    body("landmark")
        .optional()
        .trim()
        .isLength({ max: 150 })
        .withMessage("Landmark cannot exceed 150 characters."),

    body("city")
        .trim()
        .notEmpty()
        .withMessage("City is required.")
        .isLength({ max: 100 }),

    body("state")
        .trim()
        .notEmpty()
        .withMessage("State is required.")
        .isLength({ max: 100 }),

    body("postalCode")
        .trim()
        .matches(postalCodeRegex)
        .withMessage("Enter a valid 6-digit Indian PIN code."),

    body("country")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Country cannot be empty.")
        .isLength({ max: 100 }),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage("Latitude must be between -90 and 90.")
        .toFloat(),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage("Longitude must be between -180 and 180.")
        .toFloat(),

    body("isDefault")
        .optional()
        .isBoolean()
        .withMessage("isDefault must be a boolean.")
        .toBoolean(),
];

export const updateAddressValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid address ID."),

    body("label")
        .optional()
        .isIn(["HOME", "WORK", "OTHER"])
        .withMessage("Label must be HOME, WORK or OTHER."),

    body("fullName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Full name cannot be empty.")
        .isLength({ min: 2, max: 100 }),

    body("phone")
        .optional()
        .trim()
        .matches(phoneRegex)
        .withMessage("Enter a valid 10-digit Indian mobile number."),

    body("addressLine1")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Address line 1 cannot be empty.")
        .isLength({ max: 200 }),

    body("addressLine2")
        .optional()
        .trim()
        .isLength({ max: 200 }),

    body("landmark")
        .optional()
        .trim()
        .isLength({ max: 150 }),

    body("city")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("City cannot be empty.")
        .isLength({ max: 100 }),

    body("state")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("State cannot be empty.")
        .isLength({ max: 100 }),

    body("postalCode")
        .optional()
        .trim()
        .matches(postalCodeRegex)
        .withMessage("Enter a valid 6-digit Indian PIN code."),

    body("country")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Country cannot be empty.")
        .isLength({ max: 100 }),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage("Invalid latitude.")
        .toFloat(),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage("Invalid longitude.")
        .toFloat(),

    body("isDefault")
        .optional()
        .isBoolean()
        .withMessage("isDefault must be a boolean.")
        .toBoolean(),
];

export const addressIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid address ID."),
];