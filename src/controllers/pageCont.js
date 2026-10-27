const League = require('../models/league');
const Club = require('../models/club');
const Jersey = require('../models/jersey');
const BankAccount = require('../models/bank');
const { default: mongoose } = require('mongoose');


module.exports = {
    get_home: async (req, res) => {
        const context = []

        try {

            const leagues = await League.find();
            // .sort({ name: 1 });
            context['leagues'] = leagues;

            const accounts = await BankAccount.find();
            context['accounts'] = accounts;

            const clubs = await Club.find();
            // .populate("league")
            // .sort({ name: 1 });
            context['clubs'] = clubs;


            const jerseys = await Jersey.find()
                .populate("league")
            // .populate("club")
            // .sort({ createdAt: -1 });
            context['jerseys'] = jerseys;
            

            res.render("index", {
                leagues,
                clubs,
                jerseys,
                accounts

            });

        } catch (error) {

            console.error(error);

            res.status(500).send("Server Error");
        }

    },

    getClubJerseys: async (req, res) => {

        const context = []
        try {

            const clubId = req.params.clubId;

            

            const club = await Club.findById(clubId)
                .populate("league");

            if (!club) {
                return res.status(404).render("404");
            }

            const jerseys = await Jersey.find({
                club: clubId
            });

             const accounts = await BankAccount.find();
            context['accounts'] = accounts;

            res.render("club_jerseys", {
                club,
                jerseys,
                accounts
            });

        } catch (error) {
            console.error(error);
            res.status(500).send("Server Error");
        }
    },


    get_all_product: async (req, res) => {
        const context = []

        try {

            const leagues = await League.find();
            // .sort({ name: 1 });
            context['leagues'] = leagues;

            const accounts = await BankAccount.find();
            context['accounts'] = accounts;

            const clubs = await Club.find();
            // .populate("league")
            // .sort({ name: 1 });
            context['clubs'] = clubs;


            const jerseys = await Jersey.find()
                .populate("league")
            // .populate("club")
            // .sort({ createdAt: -1 });
            context['jerseys'] = jerseys;

            res.render("products", {
                leagues,
                clubs,
                jerseys,
                accounts

            });

        } catch (error) {

            console.error(error);

            res.status(500).send("Server Error");
        }

    },

    get_others: async (req, res) => {
        const context = []

        try {

            const leagues = await League.find();
            // .sort({ name: 1 });
            context['leagues'] = leagues;

            const accounts = await BankAccount.find();
            context['accounts'] = accounts;

            const clubs = await Club.find();
            // .populate("league")
            // .sort({ name: 1 });
            context['clubs'] = clubs;


            const jerseys = await Jersey.find()
                .populate("league")
            // .populate("club")
            // .sort({ createdAt: -1 });
            context['jerseys'] = jerseys;

            res.render("others", {
                leagues,
                clubs,
                jerseys,
                accounts

            });

        } catch (error) {

            console.error(error);

            res.status(500).send("Server Error");
        }

    },
   
    get_about: async (req, res) => {
        try {     

            res.render("about-us")
            
        } catch (error) {
            
        }
    }


    
}