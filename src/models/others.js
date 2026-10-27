const mongoose = require("mongoose");

const leagueSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    logo: {
        type: String,
        required: true
    },

}, {
    timestamps: true
});



const League = mongoose.model("league", leagueSchema);


module.exports = League;