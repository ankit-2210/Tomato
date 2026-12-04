import mongoose, { Document, Schema, Types } from "mongoose";

export type AddressType = "HOME" | "WORK" | "OTHER";

export interface IAddress extends Document {
    userId: Types.ObjectId;

    label: AddressType;

    fullName: string;
    phone: string;

    addressLine1: string;
    addressLine2?: string;
    landmark?: string;

    city: string;
    state: string;
    postalCode: string;
    country: string;

    latitude?: number;
    longitude?: number;

    isDefault: boolean;

    createdAt: Date;
    updatedAt: Date;
}

const addressSchema = new Schema<IAddress>({
    // Owner
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },

    // Address label
    label:{
        type: String,
        enum: ["HOME", "WORK", "OTHER"],
        default: "HOME",
        required: true,
    },

    // Recipient details
    fullName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
    },

    phone: {
        type: String,
        required: true,
        trim: true,
        maxlength: 15,
    },

    // Address details
    addressLine1: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
    },

    addressLine2: {
        type: String,
        trim: true,
        maxlength: 200,
    },

    landmark: {
        type: String,
        trim: true,
        maxlength: 150,
    },

    city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },

    state: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },

    postalCode: {
        type: String,
        required: true,
        trim: true,
        maxlength: 10,
    },

    country: {
        type: String,
        required: true,
        trim: true,
        default: "India",
        maxlength: 100,
    },

    // Location coordinates
    latitude: {
        type: Number,
        min: -90,
        max: 90,
    },

    longitude: {
        type: Number,
        min: -180,
        max: 180,
    },

    // Default address
    isDefault: {
        type: Boolean,
        default: false,
        index: true,
    },
}, {
    timestamps: true,
});


// Indexes
addressSchema.index({
    userId: 1,
    createdAt: -1,
});

addressSchema.index({
    userId: 1,
    isDefault: 1,
});

addressSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isDefault: true,
        },
        name: "unique_default_address_per_user",
    }
);

// Model
const Address = mongoose.model<IAddress>(
    "Address", 
    addressSchema
);

export default Address;


// A user can have:
// User
//  ├── Home
//  ├── Work
//  └── Other

// {
//     "label": "HOME",
//     "fullName": "Ankit Agarwal",
//     "phone": "9876543210",
//     "addressLine1": "123 Ballygunge Road",
//     "addressLine2": "Apartment 4B",
//     "landmark": "Near ABC Mall",
//     "city": "Kolkata",
//     "state": "West Bengal",
//     "postalCode": "700019",
//     "country": "India",
//     "latitude": 22.5285,
//     "longitude": 88.3661,
//     "isDefault": true
// }

