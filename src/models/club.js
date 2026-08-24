const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema({
    league: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "league",
        required: true
    },

    name: {
        type: String, 
        required: true,
        trim: true
    },

    logo: {
        type: String,
        default: ""  
    }

}, {
    timestamps: true
});



const Club = mongoose.model("club", clubSchema);

module.exports = Club;


