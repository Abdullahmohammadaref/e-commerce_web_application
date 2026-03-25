    import mongoose from 'mongoose';
    import * as string_decoder from "node:string_decoder";

const purchaseSchema = new mongoose.Schema(
    {
        User:
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        Products:
            [
                {
                    productId: {
                        type: String,
                        required: true,
                    },
                    name: {
                        type: String,
                        required: true,
                    },
                    image: {
                        type: String,
                        required: false,
                    },
                    quantity: {
                        type: Number,
                        required: true,
                        min: 1,
                    },
                    price: {
                        type: Number,
                        required: true,
                    },

                }
            ]
    },
    {
        timestamps: true
    }
)

const Purchase = mongoose.model('Purchase', purchaseSchema)

export default Purchase;