// const mongoose = require("mongoose");

// const jerseySchema = new mongoose.Schema({

//     league: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "league",
//         required: true
//     },

//     club: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "club",
//         required: true
//     },

//     name: {
//         type: String,
//         required: true
//     },

//     description: String,

//     season: {
//         type: String,
//         default: "2025/2026"
//     },

//     jerseyType: {
//         type: String,
//         enum: [
//             "Home",
//             "Away",
//             "Third",
//             "Goalkeeper"
//         ],
//         required: true
//     },

//     images: [
//         {
//             type: String
//         }
//     ],

//     sizes: [
//         {
//             size: {
//                 type: String,
//                 enum: [
//                     "S",
//                     "M",
//                     "L",
//                     "XL",
//                     "XXL"
//                 ]
//             },

//             quantity: {
//                 type: Number,
//                 default: 0
//             }
//         }
//     ],

//     price: {
//         type: Number,
//         required: true
//     },

//     discountPrice: Number,

//     featured: {
//         type: Boolean,
//         default: false
//     },

//     inStock: {
//         type: Boolean,
//         default: true
//     }

// }, {
//     timestamps: true
// });

// const Jersey = mongoose.model("jersey", jerseySchema);


// module.exports = Jersey;



const mongoose = require("mongoose");

const jerseySchema = new mongoose.Schema({

    league: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "league",
        required: false
    },

    club: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "club",
        required: false
    },

    country: {
        type: String,
        default: null
    },

    // Added category to classify jerseys that aren't clubs or countries
    category: {
        type: String,
        enum: ["Club", "Other"],
        default: "Club"
    },

    name: {
        type: String,
        required: true
    },

    description: String,

    season: {
        type: String,
        default: "2025/2026"
    },

    jerseyType: {
        type: String,
        enum: [
            "Home",
            "Away",
            "Third",
            "Goalkeeper"
        ],
        required: true
    },

    images: [
        {
            type: String
        }
    ],

    sizes: [
        {
            size: {
                type: String,
                enum: [
                    "S",
                    "M",
                    "L",
                    "XL",
                    "XXL"
                ]
            },

            quantity: {
                type: Number,
                default: 0
            }
        }
    ],

    price: {
        type: Number,
        required: true
    },

    discountPrice: Number,

    featured: {
        type: Boolean,
        default: false
    },

    inStock: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const Jersey = mongoose.model("jersey", jerseySchema);

module.exports = Jersey;