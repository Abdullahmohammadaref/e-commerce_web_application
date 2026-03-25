import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            default: 0,
            required: true
        },
        description: {
            type: String,
            required: false
        },
        stock:{
            type: Number,
            default:0,
            required:true
        },
        image:
        {
            type: String,
            required: false
        },
        category:
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
        },
        brand:
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Brand',
                required: true,
            },
        isFeatured:
        {
            type: Boolean,
            default: false
        }

    },
    {
        timestamps: true
    }
)

const Product = mongoose.model('Product', productSchema)

export default Product;