import mongoose from "mongoose";
import Address from "../model/Address.js";

export const setUserDefaultAddress = async (
    userId: mongoose.Types.ObjectId,
    addressId: mongoose.Types.ObjectId
) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            const address = await Address.findOne({
                _id: addressId,
                userId,
            }).session(session);

            if (!address) {
                throw new Error("ADDRESS_NOT_FOUND");
            }

            await Address.updateMany(
                {
                    userId,
                    isDefault: true,
                    _id: { $ne: addressId },
                },
                {
                    $set: { isDefault: false },
                },
                { session }
            );

            await Address.updateOne(
                {
                    _id: addressId,
                    userId,
                },
                {
                    $set: { isDefault: true },
                },
                { session }
            );
        });
    } finally {
        await session.endSession();
    }
};