import mongoose from "mongoose";
import type { Response } from "express";

import { AuthenticationRequest } from "../middlewares/auth.js";
import TryCatch from "../middlewares/trycatch.js";
import Address from "../model/Address.js";

import { setUserDefaultAddress } from "../utils/address.js";

const isValidObjectId = (id: unknown): boolean => {
    return (
        typeof id === "string" &&
        mongoose.Types.ObjectId.isValid(id)
    );
};

/**
 * GET /api/address
 *
 * Get all addresses belonging to the authenticated user.
 */

export const getAddresses = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if(!req.user) {
        return res.status(401).json({ 
            success: false,
            message: "Unauthorized" 
        });
    }

    const addresses = await Address.find({
        userId: req.user._id,
    })
        .sort({
            isDefault: -1,
            createdAt: -1,
        })
        .lean();

    return res.status(200).json({
        success: true,
        message: "Addresses fetched successfully.",
        addresses,
    });
});

/**
 * GET /api/address/:id
 *
 * Get a single address belonging to the authenticated user.
 */

export const getAddress = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if(!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }

    const addressId = req.params.id;
    if(typeof addressId !== "string" || !isValidObjectId(addressId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid address ID."
        });
    }

    const address = await Address.findOne({
        _id: addressId,
        userId: req.user._id,
    }).lean();

    if(!address) {
        return res.status(404).json({
            success: false,
            message: "Address not found."
        });
    }

    return res.status(200).json({
        success: true,
        message: "Address fetched successfully.",
        address,
    });
});

/**
 * POST /api/address
 *
 * Create a new address.
 */
export const createAddress = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if(!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }

    const {
        label,
        fullName,
        phone,
        addressLine1,
        addressLine2,
        landmark,
        city,
        state,
        postalCode,
        country = "India",
        latitude,
        longitude,
        isDefault = false,
    } = req.body;


    // Required fields
    if(!label || !fullName || !phone || !addressLine1 || !city || !state || !postalCode) {
        return res.status(400).json({
            success: false,
            message: "All required fields must be provided."
        });
    }

    // Validate label
    const validLabels = ["HOME", "WORK", "OTHER"];
    if(label !== undefined && !validLabels.includes(label)) {
        return res.status(400).json({
            success: false,
            message: "Invalid label. Must be one of: HOME, WORK, OTHER."
        });
    }

    // Validate phone
    const normalizedPhone = String(phone).trim();
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid 10-digit Indian phone number.",
        });
    }

    // Validate postal code
    const normalizedPostalCode = String(postalCode).trim();
    if (!/^\d{6}$/.test(normalizedPostalCode)) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid 6-digit Indian postal code.",
        });
    }

    // Validate coordinates if supplied
    if(latitude !== undefined && (typeof latitude !== "number" || latitude < -90 || latitude > 90)) {
        return res.status(400).json({
            success: false,
            message: "Latitude must be a number between -90 and 90.",
        });
    }

    if(longitude !== undefined && (typeof longitude !== "number" || longitude < -180 || longitude > 180)) {
        return res.status(400).json({
            success: false,
            message: "Longitude must be a number between -180 and 180.",
        });
    }

    // Handle default address
    const shouldBeDefault = Boolean(isDefault);
    if(shouldBeDefault) {
        await Address.updateMany(
            { userId: req.user._id, isDefault: true },
            { $set: { isDefault: false } }
        );
    }

    // Create address
    const addressData = {
        userId: req.user._id,
        label: label || "HOME",
        fullName: String(fullName).trim(),
        phone: normalizedPhone,
        addressLine1: String(addressLine1).trim(),
    
        ...(addressLine2
            ? { addressLine2: String(addressLine2).trim() }
            : {}),

        ...(landmark
            ? { landmark: String(landmark).trim() }
            : {}),

        city: String(city).trim(),
        state: String(state).trim(),
        postalCode: normalizedPostalCode,
        country: String(country).trim(),

        ...(latitude !== undefined
            ? { latitude }
            : {}),

        ...(longitude !== undefined
            ? { longitude }
            : {}),

        isDefault: shouldBeDefault,
    };

    const address = await Address.create(addressData);

    return res.status(201).json({
        success: true,
        message: "Address created successfully.",
        address,
    });

});


/**
 * PATCH /api/address/:id
 *
 * Update an existing address.
 */

export const updateAddress = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized.",
        });
    }

    const addressId = req.params.id;
    if (typeof addressId !== "string" || !isValidObjectId(addressId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid address ID.",
        });
    }

    const existingAddress =
            await Address.findOne({
                _id: addressId,
                userId: req.user._id,
            });

    if (!existingAddress) {
        return res.status(404).json({
            success: false,
            message: "Address not found.",
        });
    }

    const {
        label,
        fullName,
        phone,
        addressLine1,
        addressLine2,
        landmark,
        city,
        state,
        postalCode,
        country,
        latitude,
        longitude,
            isDefault,
    } = req.body;

    // Validate label
    if (label !== undefined && !["HOME", "WORK", "OTHER"].includes(label)) {
        return res.status(400).json({
            success: false,
            message:
                "Address label must be HOME, WORK or OTHER.",
        });
    }

    // Validate phone
    if (phone !== undefined) {
        const normalizedPhone = String(phone).trim();
        if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide a valid 10-digit Indian phone number.",
            });
        }

        existingAddress.phone = normalizedPhone;
    }

    // Validate postal code
    if (postalCode !== undefined) {
        const normalizedPostalCode = String(postalCode).trim();
        if (!/^\d{6}$/.test(normalizedPostalCode)) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide a valid 6-digit postal code.",
            });
        }

        existingAddress.postalCode = normalizedPostalCode;
    }

    // Validate coordinates
    if (latitude !== undefined && (typeof latitude !== "number" || latitude < -90 || latitude > 90)) {
        return res.status(400).json({
            success: false,
            message: "Invalid latitude.",
        });
    }

    if (longitude !== undefined &&(typeof longitude !== "number" || longitude < -180 || longitude > 180)) {
        return res.status(400).json({
            success: false,
            message: "Invalid longitude.",
        });
    }

    // Update fields
    if (label !== undefined) {
        existingAddress.label = label;
    }

    if (fullName !== undefined) {
        existingAddress.fullName = String(fullName).trim();
    }

    if (addressLine1 !== undefined) {
        existingAddress.addressLine1 = String(addressLine1).trim();
    }

    if (addressLine2 !== undefined) {
        existingAddress.addressLine2 = String(addressLine2).trim();
    }

    if (landmark !== undefined) {
        existingAddress.landmark = String(landmark).trim();
    }

    if (city !== undefined) {
        existingAddress.city = String(city).trim();
    }

    if (state !== undefined) {
        existingAddress.state = String(state).trim();
    }

    if (country !== undefined) {
        existingAddress.country = String(country).trim();
    }

    if (latitude !== undefined) {
        existingAddress.latitude = latitude;
    }

    if (longitude !== undefined) {
        existingAddress.longitude = longitude;
    }

    // Handle default address
    if (isDefault === true) {
        await Address.updateMany({
            userId: req.user._id,
            _id: {
                $ne: existingAddress._id,
            },
            isDefault: true,
        },
        {
            $set: {
                isDefault: false,
            },
        });

        existingAddress.isDefault = true;
    } 
    else if (isDefault === false) {
        existingAddress.isDefault = false;
    }

    await existingAddress.save();

    return res.status(200).json({
        success: true,
        message: "Address updated successfully.",
        address: existingAddress,
    });
});

/**
 * DELETE /api/address/:id
 *
 * Delete an address belonging to the authenticated user.
 */
export const deleteAddress = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized.",
        });
    }

    const addressId = req.params.id;
    if (typeof addressId !== "string" || !isValidObjectId(addressId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid address ID.",
        });
    }

    const address = await Address.findOne({
        _id: addressId,
        userId: req.user._id,
    });

    if (!address) {
        return res.status(404).json({
            success: false,
            message: "Address not found.",
        });
    }

    await Address.deleteOne({
        _id: address._id,
    });

    // If the deleted address was default,
    // promote the newest remaining address.
    if (address.isDefault) {
        const nextAddress =
            await Address.findOne({
                userId: req.user._id,
            }).sort({
                createdAt: -1,
            });

        if (nextAddress) {
            nextAddress.isDefault = true;
            await nextAddress.save();
        }
    }

    return res.status(200).json({
        success: true,
        message: "Address deleted successfully.",
    });
})

/**
 * PATCH /api/address/:id/default
 *
 * Make an address the user's default address.
 */

export const setDefaultAddress = TryCatch(async (req: AuthenticationRequest, res: Response) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized.",
        });
    }

    const addressId = req.params.id;

    if (typeof addressId !== "string" || !isValidObjectId(addressId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid address ID.",
        });
    }

    try {
        await setUserDefaultAddress(
            new mongoose.Types.ObjectId(req.user._id),
            new mongoose.Types.ObjectId(addressId)
        );
    } 
    catch (error) {
        if (error instanceof Error && error.message === "ADDRESS_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Address not found.",
            });
        }

        throw error;
    }

    const address = await Address.findOne({
        _id: addressId,
        userId: req.user._id,
    }).lean();

    return res.status(200).json({
        success: true,
        message: "Default address updated successfully.",
        address,
    });
});





