import express from "express";

import {
    getAddresses,
    getAddress,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
} from "../controller/address.js";

import { isAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

import {
    createAddressValidator,
    updateAddressValidator,
    addressIdValidator,
} from "../validators/addressValidator.js";

const router = express.Router();

router.use(isAuth);

// Get all addresses
router.get("/", getAddresses);

// Get one address
router.get(
    "/:id",
    addressIdValidator,
    validate,
    getAddress
);

// Create address
router.post(
    "/",
    createAddressValidator,
    validate,
    createAddress
);

// Update address
router.patch(
    "/:id",
    updateAddressValidator,
    validate,
    updateAddress
);

// Set default address
router.patch(
    "/:id/default",
    addressIdValidator,
    validate,
    setDefaultAddress
);

// Delete address
router.delete(
    "/:id",
    addressIdValidator,
    validate,
    deleteAddress
);

export default router;