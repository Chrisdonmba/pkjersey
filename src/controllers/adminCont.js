const League = require('../models/league');
const Club = require('../models/club');
const Jersey = require('../models/jersey');
const Order = require('../models/order')
const BankAccount = require('../models/bank');
const { sendStatusUpdateEmail, sendPaymentConfirmedEmail } = require("../helper/emailHandler");
const path = require('path');
const fs = require('fs');
const { default: mongoose } = require('mongoose');


module.exports = {
    // get_home: async (req, res) => {
    //     try {


    //         // Pass the registered user count to the view
    //         res.render('./adminViews/home');
    //     } catch (error) {
    //         console.error('Error fetching registered user count:', error);
    //         return res.status(500).json({ error: 'Server error while fetching registered users' });
    //     }
    // },

    // get_home: async (req, res) => {
    //     try {
    //         // 1. Get Total Orders (Count all documents in the orders collection)
    //         const totalOrders = await Order.countDocuments();

    //         // 2. Get Total Revenue (Sum up the amount field across all orders)
    //         // NOTE: Replace "$totalAmount" with the actual field name in your schema
    //         const revenueResult = await Order.aggregate([
    //             {
    //                 $group: {
    //                     _id: null,
    //                     totalRevenue: { $sum: "$totalAmount" }
    //                 }
    //             }
    //         ]);

    //         // Extract the number (defaults to 0 if no orders exist yet)
    //         const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    //         // 3. Pass the data to the view
    //         res.render('./adminViews/home', {
    //             totalOrders,
    //             totalRevenue,
    //             topJerseys
    //         });

    //     } catch (error) {
    //         console.error('Error fetching dashboard stats:', error);
    //         return res.status(500).json({ error: 'Server error while fetching dashboard stats' });
    //     }
    // },

    get_home: async (req, res) => {
        try {
            // 1. Total Orders (Filtered by Paid)
            const totalOrders = await Order.countDocuments({ paymentStatus: "Paid" });

            // 2. Total Revenue (Filtered by Paid)
            const revenueResult = await Order.aggregate([
                // MUST BE FIRST: Only look at documents where paymentStatus is "Paid"
                { $match: { paymentStatus: "Paid" } },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: "$totalAmount" }
                    }
                }
            ]);
            const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

            // 3. Top 3 Selling Jerseys (Filtered by Paid)
            const topJerseys = await Order.aggregate([
                // MUST BE FIRST: Only count items from paid orders
                { $match: { paymentStatus: "Paid" } },

                // Step A: Break apart the orderItems array
                { $unwind: "$orderItems" },

                // Step B: Group by jersey ID, sum quantities and calculate revenue
                {
                    $group: {
                        _id: "$orderItems.jersey",
                        soldCount: { $sum: "$orderItems.quantity" },
                        revenue: { $sum: { $multiply: ["$orderItems.quantity", "$orderItems.price"] } }
                    }
                },

                // Step C: Sort from highest sold to lowest
                { $sort: { soldCount: -1 } },

                // Step D: Only keep the top 3
                { $limit: 3 },

                // Step E: Join with the 'jerseys' collection
                {
                    $lookup: {
                        from: "jerseys",
                        localField: "_id",
                        foreignField: "_id",
                        as: "jerseyDetails"
                    }
                },

                // Step F: Flatten the lookup array
                { $unwind: "$jerseyDetails" },

                // Step G: Format the final output for EJS
                {
                    $project: {
                        _id: 1,
                        name: "$jerseyDetails.name",
                        imageUrl: { $arrayElemAt: ["$jerseyDetails.images", 0] },
                        soldCount: 1,
                        revenue: 1,
                        trendPercentage: { $literal: 15 }
                    }
                }
            ]);

            // Get the current year to filter sales
            const currentYear = new Date().getFullYear();

            // 1. Aggregate Sales by Month and Jersey Type
            const monthlySalesData = await Order.aggregate([
                {
                    $match: {
                        paymentStatus: "Paid",
                        createdAt: {
                            $gte: new Date(`${currentYear}-01-01`),
                            $lte: new Date(`${currentYear}-12-31T23:59:59.999Z`)
                        }
                    }
                },
                { $unwind: "$orderItems" },
                {
                    $lookup: {
                        from: "jerseys",
                        localField: "orderItems.jersey",
                        foreignField: "_id",
                        as: "jerseyDetails"
                    }
                },
                { $unwind: "$jerseyDetails" },
                {
                    $group: {
                        _id: { $month: "$createdAt" },
                        homeSales: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$jerseyDetails.jerseyType", "Home"] },
                                    { $multiply: ["$orderItems.quantity", "$orderItems.price"] }, 0
                                ]
                            }
                        },
                        awaySales: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$jerseyDetails.jerseyType", "Away"] },
                                    { $multiply: ["$orderItems.quantity", "$orderItems.price"] }, 0
                                ]
                            }
                        },
                        thirdSales: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$jerseyDetails.jerseyType", "Third"] },
                                    { $multiply: ["$orderItems.quantity", "$orderItems.price"] }, 0
                                ]
                            }
                        },
                        gkSales: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$jerseyDetails.jerseyType", "Goalkeeper"] },
                                    { $multiply: ["$orderItems.quantity", "$orderItems.price"] }, 0
                                ]
                            }
                        }
                    }
                }
            ]);

            // 2. Format data and calculate stacked percentages
            const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
            const chartData = monthNames.map(name => ({
                month: name, homeSales: 0, awaySales: 0, thirdSales: 0, gkSales: 0, total: 0
            }));

            let maxMonthlySales = 0;

            monthlySalesData.forEach(data => {
                const monthIndex = data._id - 1;
                const total = data.homeSales + data.awaySales + data.thirdSales + data.gkSales;

                chartData[monthIndex].homeSales = data.homeSales;
                chartData[monthIndex].awaySales = data.awaySales;
                chartData[monthIndex].thirdSales = data.thirdSales;
                chartData[monthIndex].gkSales = data.gkSales;
                chartData[monthIndex].total = total;

                if (total > maxMonthlySales) maxMonthlySales = total;
            });

            // Calculate CSS heights for a stacked bar approach
            chartData.forEach(data => {
                // Overall height of the column relative to the best-selling month
                data.barHeightPct = maxMonthlySales > 0 && data.total > 0 ? (data.total / maxMonthlySales) * 100 : 5;

                // Individual segment heights relative to the *month's total*
                data.homePct = data.total > 0 ? (data.homeSales / data.total) * 100 : 0;
                data.awayPct = data.total > 0 ? (data.awaySales / data.total) * 100 : 0;
                data.thirdPct = data.total > 0 ? (data.thirdSales / data.total) * 100 : 0;
                data.gkPct = data.total > 0 ? (data.gkSales / data.total) * 100 : 0;
            });

            // 4. Pass the data to the view
            res.render('./adminViews/home', {
                totalOrders,
                totalRevenue,
                topJerseys,
                chartData
            });

        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            return res.status(500).json({ error: 'Server error while fetching dashboard stats' });
        }
    },

    get_stock: async (req, res) => {
        const context = [];
        try {

            const jerseys = await Jersey.find();
            context['jerseys'] = jerseys
            // console.log(jerseys)


            res.render('./adminViews/stock', { jerseys })

        } catch (error) {
            return res.status(500).json({ error: 'Server error while fetching orders' });
        }
    },


    get_add_jersey: async (req, res) => {
        const context = {}
        try {

            const leagues = await League.find();
            context['leagues'] = leagues;

            const clubs = await Club.find();
            context['clubs'] = clubs;

            res.render('./adminViews/add_jersey', { leagues, clubs });

        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    },


    get_view_jersey: async (req, res) => {

        try {

            const context = {};

            const jersey = await Jersey.findById(req.params.id);

            if (!jersey) {

                return res.redirect("/admin/jerseys");

            }

            const leagues = await League.find().sort({ name: 1 });

            const clubs = await Club.find().sort({ name: 1 });

            context.jersey = jersey;
            context.leagues = leagues;
            context.clubs = clubs;

            res.render("./adminViews/view_jersey", context);

        } catch (err) {

            console.log(err);

            return res.status(500).send("Server Error");

        }

    },

    deleteJersey: async (req, res) => {

        try {

            const { id } = req.params;

            const jersey = await Jersey.findById(id);

            if (!jersey) {

                return res.status(404).send("Jersey not found");

            }

            await Jersey.findByIdAndDelete(id);

            return res.redirect("/admin/home");

        } catch (err) {

            console.log(err);

            return res.status(500).send("Server Error");

        }

    },

    get_league_club: async (req, res) => {
        const context = {}
        try {

            const allLeagues = await League.find();
            context['leagues'] = allLeagues
            // console.log(allLeagues);



            res.render('./adminViews/league_club', { leagues: allLeagues });
        } catch (error) {
            return res.status(500).json({ error: 'Server error while fetching orders' });
        }
    },

    get_view_league_club: async (req, res) => {

        try {

            const context = {};

            const leagues = await League
                .find()
                .sort({ createdAt: -1 });

            const clubs = await Club
                .find()
                .populate("league")
                .sort({ createdAt: -1 });

            context.leagues = leagues;
            context.clubs = clubs;

            res.render("./adminViews/view_league_club", context);

        } catch (error) {

            console.log(error);

            return res.status(500).send("Server Error");

        }

    },


    get_orders: async (req, res) => {
        const context = {}
        try {

            const orders = await Order.find().populate("orderItems.jersey")
                .sort({ createdAt: -1 });
            context['orders'] = orders
            // console.log(orders)

            const totalOrders = await Order.countDocuments();

            const pendingOrders = await Order.countDocuments({
                orderStatus: "Pending"
            });

            const processingOrders = await Order.countDocuments({
                orderStatus: "Processing"
            });

            const shippedOrders = await Order.countDocuments({
                orderStatus: "Shipped"
            });

            const completedOrders = await Order.countDocuments({
                orderStatus: "Delivered"
            });

            res.render('./adminViews/order', { orders, totalOrders, pendingOrders, processingOrders, shippedOrders, completedOrders })

        } catch (error) {
            return res.status(500).json({ error: 'Server error while fetching orders' });
        }
    },

    get_view_order: async (req, res) => {

        try {

            const order =
                await Order.findById(req.params.id)
                    .populate("orderItems.jersey");

            if (!order) {

                return res.redirect("/admin/orders");

            }

            res.render(
                './adminViews/view_order',
                {
                    order
                }
            );

        } catch (error) {

            console.log(error);

            return res.redirect("/admin/orders");

        }

    },


    get_add_bank: async (req, res) => {

        const context = {};

        try {

            const accounts = await BankAccount.find()
                .sort({ createdAt: -1 });

            context.accounts = accounts;

            res.render("./adminViews/add_account", context);

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                success: false,
                message: "Server error while fetching payment accounts"
            });

        }

    },

    get_new_order: async (req, res) => {

        try {

            const context = {};

            const orders = await Order.find({

                orderStatus: "Processing"

            }).sort({

                createdAt: -1

            });

            context.orders = orders;

            res.render("./adminViews/new_order", context);

        } catch (error) {

            console.log(error);

            return res.status(500).json({

                error: "Server error while fetching orders"

            });

        }

    },


    createLeague: async (req, res) => {
        try {

            const {
                name,
                // country,

            } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: "League name  is required"
                });
            }

            const existingLeague = await League.findOne({
                name: name.trim()
            });

            if (existingLeague) {
                return res.status(400).json({
                    success: false,
                    message: "League already exists"
                });
            }

            let logo = "";

            if (req.file) {
                logo = `/uploads/leagues/${req.file.filename}`;
            }

            const league = await League.create({
                name: name.trim(),
                // country,
                logo,

            });


            return res.status(201).json({
                success: true,
                message: "League created successfully",
                redirectURL: '/admin/home'
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    },

    create_club: async (req, res) => {
        try {

            const { name, league } = req.body;


            if (!name || !league) {
                return res.status(400).json({
                    success: false,
                    message: "Club name and league are required"
                });
            }

            const leagueExists = await League.findById(league);

            if (!leagueExists) {
                return res.status(404).json({
                    success: false,
                    message: "League not found"
                });
            }

            const existingClub = await Club.findOne({
                name: name.trim(),
                league
            });

            if (existingClub) {
                return res.status(400).json({
                    success: false,
                    message: "Club already exists in this league"
                });
            }

            let logo = "";

            if (req.file) {
                logo = `/uploads/clubs/${req.file.filename}`;
            }

            const club = await Club.create({
                name: name.trim(),
                // stadium: stadium.trim(),
                league,
                logo
            });

            return res.status(201).json({
                success: true,
                message: "Club created successfully",
                redirectURL: '/admin/home'
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    },


    createJersey: async (req, res) => {
    try {
        const {
            category,
            league,
            club,
            country,
            name,
            description,
            season,
            jerseyType,
            price,
            discountPrice,
            featured,
            inStock
        } = req.body;

        if (!name || !jerseyType || !price) {
            return res.status(400).json({
                success: false,
                message: "Required fields missing"
            });
        }

        let leagueId = null;
        let clubId = null;
        let countryName = null;

        if (category === "Club") {
            if (!league || !club) {
                return res.status(400).json({ success: false, message: "League and Club are required for club jerseys" });
            }
            const leagueExists = await League.findById(league);
            if (!leagueExists) return res.status(404).json({ success: false, message: "League not found" });

            const clubExists = await Club.findById(club);
            if (!clubExists) return res.status(404).json({ success: false, message: "Club not found" });

            leagueId = league;
            clubId = club;
        } else if (category === "Country") {
            if (!country) {
                return res.status(400).json({ success: false, message: "Country name is required" });
            }
            countryName = country;
        }

        const imagePaths = [];
        if (req.files) {
            req.files.forEach(file => {
                imagePaths.push(`/uploads/jerseys/${file.filename}`);
            });
        }

        await Jersey.create({
            category: category || "Club",
            league: leagueId,
            club: clubId,
            country: countryName,
            name,
            description,
            season,
            jerseyType,
            images: imagePaths,
            sizes: JSON.parse(req.body.sizes),
            price,
            discountPrice,
            featured: featured === "true",
            inStock: inStock === "true"
        });

        return res.status(201).json({
            success: true,
            message: "Jersey created successfully",
            redirectURL: '/admin/home'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
},


    updateJersey: async (req, res) => {
        try {
            const jerseyId = req.params.id;

            const existingJersey = await Jersey.findById(jerseyId);
            if (!existingJersey) {
                return res.status(404).json({ success: false, message: 'Jersey not found' });
            }

            const sizes = [
                { size: 'S', quantity: Number(req.body.sizeS) || 0 },
                { size: 'M', quantity: Number(req.body.sizeM) || 0 },
                { size: 'L', quantity: Number(req.body.sizeL) || 0 },
                { size: 'XL', quantity: Number(req.body.sizeXL) || 0 },
                { size: 'XXL', quantity: Number(req.body.sizeXXL) || 0 }
            ];

            let updatedImages = existingJersey.images;
            if (req.files && req.files.length > 0) {
                const newImagePaths = req.files.map(file => `/uploads/jerseys/${file.filename}`);
                updatedImages = [...newImagePaths, ...existingJersey.images];
            }

            const updateData = {
                league: req.body.league,
                club: req.body.club,
                name: req.body.name,
                season: req.body.season,
                jerseyType: req.body.jerseyType,
                description: req.body.description,
                price: Number(req.body.price),
                discountPrice: req.body.discountPrice ? Number(req.body.discountPrice) : undefined,
                featured: req.body.featured === 'on' || req.body.featured === true,
                inStock: req.body.inStock === 'on' || req.body.inStock === true,
                sizes: sizes,
                images: updatedImages
            };

            const updatedJersey = await Jersey.findByIdAndUpdate(jerseyId, updateData, {
                new: true,
                runValidators: true
            });
            
            

            res.status(200).json({
                success: true,
                message: 'Product updated successfully',
                jersey: updatedJersey
            });

        } catch (error) {
            console.error('Error updating jersey:', error);
            res.status(500).json({
                success: false,
                message: 'Server error while updating product',
                error: error.message
            });
        }
    },


    updateOrderStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { orderStatus } = req.body;

            if (!orderStatus) {
                return res.status(400).send("Order status is required.");
            }

            const order = await Order.findById(id);

            if (!order) {
                return res.status(404).send("Order not found.");
            }

            const previousStatus = order.orderStatus;

            order.orderStatus = orderStatus;
            await order.save();

            // Send status update email if the status actually changed
            if (previousStatus !== orderStatus) {
                await sendStatusUpdateEmail({ order, newStatus: orderStatus });
            }

            return res.redirect(`/admin/view-order/${id}`);
        } catch (err) {
            console.log(err);
            return res.status(500).send("Server Error");
        }
    },


    createPaymentMethod: async (req, res) => {

        try {

            const {
                accountName,
                bankName,
                accountNumber,
                instructions
            } = req.body;


            // Required fields
            if (!accountName || !bankName || !accountNumber) {

                return res.status(400).json({

                    success: false,

                    message: "Account name, bank name and account number are required."

                });

            }


            // Validate account number
            if (!/^[0-9]{10}$/.test(accountNumber)) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid account number. It must contain exactly 10 digits."

                });

            }


            // Check if account already exists
            const existing = await BankAccount.findOne({
                accountNumber
            });


            if (existing) {

                return res.status(400).json({

                    success: false,

                    message: "This account already exists."

                });

            }


            // Create payment method
            const paymentMethod = await BankAccount.create({

                accountName,

                bankName,

                accountNumber,

                instructions

            });


            return res.status(201).json({

                success: true,

                message: "Payment method added successfully.",

                redirectURL: "/admin/home"

            });


        } catch (error) {

            console.error("Create payment method error:", error);

            return res.status(500).json({

                success: false,

                message: "Server error."

            });

        }

    },



    confirmPayment: async (req, res) => {
        try {
            const order = await Order.findById(req.params.id);

            if (!order) {
                return res.redirect("/admin/orders");
            }

            order.paymentStatus = "Paid";
            order.orderStatus = "Processing";

            await order.save();

            // Send confirmation email to customer
            await sendPaymentConfirmedEmail({ order });

            res.redirect("/admin/orders");
        } catch (error) {
            console.log(error);
            res.redirect("back");
        }
    },

    // account management functions can be added here in the future
    enableAccount: async (req, res) => {
        try {

            const account = await BankAccount.findById(req.params.id);

            if (!account) {
                return res.redirect("/admin/add-bank");
            }

            account.active = true;

            await account.save();

            res.redirect("/admin/add-bank");

        } catch (error) {

            console.error(error);

            res.redirect("/admin/add-bank");

        }
    },


    disableAccount: async (req, res) => {
        try {

            const account = await BankAccount.findById(req.params.id);

            if (!account) {
                return res.redirect("/admin/add-bank");
            }

            account.active = false;

            await account.save();

            res.redirect("/admin/add-bank");

        } catch (error) {

            console.error(error);

            res.redirect("/admin/add-bank");

        }
    },


    deleteAccount: async (req, res) => {
        try {

            const account = await BankAccount.findById(req.params.id);

            if (!account) {
                return res.redirect("/admin/add-bank");
            }

            await BankAccount.findByIdAndDelete(req.params.id);

            res.redirect("/admin/add-bank");

        } catch (error) {

            console.error(error);

            res.redirect("/admin/add-bank");

        }
    },


    // Edite league

    getEditLeaguePage: async (req, res) => {
        try {
            const leagueId = req.params.id;

            // 1. Validate MongoDB Object ID to prevent cast errors/crashing
            if (!mongoose.Types.ObjectId.isValid(leagueId)) {
                // You can redirect to an error page or back to the leagues list
                req.flash('error', 'Invalid League ID.');
                return res.redirect('/admin/league&club');
            }

            // 2. Fetch the league from the database
            const league = await League.findById(leagueId);

            // 3. Handle case where league doesn't exist
            if (!league) {
                req.flash('error', 'League not found.');
                return res.redirect('/admin/league&club');
            }

            // 4. Render the EJS view and pass the league data
            // Adjust the view path ('admin/edit-league') to match your folder structure
            res.render('./adminViews/edit_leagu', {
                pageTitle: 'Edit League',
                league: league // This makes <%= league._id %> work in your HTML
            });

        } catch (error) {
            console.error("Error loading edit league page:", error);

            // 5. Secure error handling
            req.flash('error', 'A server error occurred while loading the page.');
            res.redirect('/admin/league&club');
        }
    },

    editLeague: async (req, res) => {
        try {
            const leagueId = req.params.id;

            // 1. Validate MongoDB Object ID
            if (!mongoose.Types.ObjectId.isValid(leagueId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid League ID format."
                });
            }

            // 2. Find the existing league
            const league = await League.findById(leagueId);
            if (!league) {
                return res.status(404).json({
                    success: false,
                    message: "League not found."
                });
            }

            // 3. Input Validation & Sanitization
            let { name } = req.body;

            if (!name || name.trim() === "") {
                return res.status(400).json({
                    success: false,
                    message: "League name is required."
                });
            }

            // Basic XSS mitigation: remove script tags or standard HTML brackets
            name = name.trim().replace(/[<>]/g, "");

            // 4. File Validation (If a new logo is uploaded)
            let newLogoPath = league.logo; // Default to existing logo

            if (req.file) {
                const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/svg+xml"];
                const maxSize = 5 * 1024 * 1024; // 5MB

                if (!allowedTypes.includes(req.file.mimetype)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid file type. Only JPG, PNG, and SVG are allowed."
                    });
                }

                if (req.file.size > maxSize) {
                    return res.status(400).json({
                        success: false,
                        message: "File is too large. Maximum size is 5MB."
                    });
                }

                // Set the new logo path (adjust based on Cloudinary/AWS/Local storage)
                newLogoPath = req.file.path;

                // Optional: Delete the old logo from the server to save space
                // if (fs.existsSync(league.logo)) fs.unlinkSync(league.logo);
            }

            // 5. Update and Save
            league.name = name;
            league.logo = newLogoPath;

            await league.save();

            // 6. Secure Response
            return res.status(200).json({
                success: true,
                message: "League updated successfully 🎉",
                redirectURL: "/admin/league&club" // Adjust to your actual success route
            });

        } catch (error) {
            console.error("Error updating league:", error);

            // Do not expose stack traces to the client in production
            return res.status(500).json({
                success: false,
                message: "A server error occurred while updating the league."
            });
        }
    },


    deleteLeague: async (req, res) => {
        try {
            const leagueId = req.params.id;

            // 1. Validate MongoDB Object ID
            if (!mongoose.Types.ObjectId.isValid(leagueId)) {
                // Assuming you use connect-flash for flash messages
                // req.flash('error', 'Invalid League ID.'); 
                return res.redirect('/admin/league&club');
            }

            // 2. Find the league first (so we can get the logo file path)
            const league = await League.findById(leagueId);

            if (!league) {
                // req.flash('error', 'League not found.');
                return res.redirect('/admin/league&club');
            }

            // 3. Optional but recommended: Delete the logo file from the server
            if (league.logo) {
                // Adjust this path based on where your `uploads` folder is relative to the root directory
                // E.g., if logo is 'public/uploads/image.png', ensure the path points there perfectly
                const fullPath = path.join(__dirname, '..', league.logo);

                // Check if file exists, then delete it
                if (fs.existsSync(fullPath)) {
                    fs.unlinkSync(fullPath);
                }
            }

            // 4. Delete the league from the database
            await League.findByIdAndDelete(leagueId);

            // 5. Secure Redirect
            // req.flash('success', 'League deleted successfully 🗑️');
            return res.redirect('/admin/league&club');

        } catch (error) {
            console.error("Error deleting league:", error);

            // Do not expose stack traces to the client
            // req.flash('error', 'A server error occurred while deleting the league.');
            return res.redirect('/admin/league&club');
        }
    },


    getEditClubPage: async (req, res) => {
        try {
            const clubId = req.params.id;

            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                return res.redirect('/admin/league&club');
            }

            // Fetch the club (with populated league details) and all leagues in parallel
            const [club, leagues] = await Promise.all([
                Club.findById(clubId).populate('league'), // Added .populate('league') here
                League.find().sort({ name: 1 })
            ]);

            if (!club) {
                return res.redirect('/admin/league&club');
            }

            res.render('./adminViews/edit_club', {
                pageTitle: 'Edit Club',
                club,
                leagues
            });

        } catch (error) {
            console.error("Error loading edit club page:", error);
            res.redirect('/admin/league&club');
        }
    },

    editClub: async (req, res) => {
        try {
            const clubId = req.params.id;

            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                return res.status(400).json({ success: false, message: "Invalid Club ID format." });
            }

            const club = await Club.findById(clubId);
            if (!club) {
                return res.status(404).json({ success: false, message: "Club not found." });
            }

            let { name, league } = req.body;

            // 1. Validate Text Inputs
            if (!name || name.trim() === "") {
                return res.status(400).json({ success: false, message: "Club name is required." });
            }
            if (!league || !mongoose.Types.ObjectId.isValid(league)) {
                return res.status(400).json({ success: false, message: "A valid league must be selected." });
            }

            // Verify the selected league actually exists
            const leagueExists = await League.findById(league);
            if (!leagueExists) {
                return res.status(400).json({ success: false, message: "The selected league does not exist." });
            }

            // Sanitize Name
            name = name.trim().replace(/[<>]/g, "");

            // 2. Handle Logo Upload
            let newLogoPath = club.logo;
            if (req.file) {
                const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/svg+xml"];
                if (!allowedTypes.includes(req.file.mimetype)) {
                    return res.status(400).json({ success: false, message: "Invalid file type." });
                }
                newLogoPath = req.file.path;
                // Optional: Delete old club logo using fs.unlinkSync here if needed
            }

            // 3. Save updates
            club.name = name;
            club.league = league;
            club.logo = newLogoPath;
            await club.save();

            return res.status(200).json({
                success: true,
                message: "Club updated successfully 🎉",
                redirectURL: "/admin/league&club"
            });

        } catch (error) {
            console.error("Error updating club:", error);
            return res.status(500).json({ success: false, message: "A server error occurred." });
        }
    },

    deleteClub: async (req, res) => {
        try {
            const clubId = req.params.id;

            // 1. Validate ID format
            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                return res.redirect('/admin/league&club');
            }

            // 2. Find club to get logo path
            const club = await Club.findById(clubId);

            if (!club) {
                return res.redirect('/admin/league&club');
            }

            // 3. Remove logo file from disk if it exists
            if (club.logo) {
                const fullPath = path.join(__dirname, '..', club.logo);
                if (fs.existsSync(fullPath)) {
                    fs.unlinkSync(fullPath);
                }
            }

            // 4. Delete document from MongoDB
            await Club.findByIdAndDelete(clubId);

            return res.redirect('/admin/league&club');

        } catch (error) {
            console.error("Error deleting club:", error);
            return res.redirect('/admin/league&club');
        }
    },


}