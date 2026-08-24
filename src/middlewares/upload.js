// const multer = require("multer");
// const path = require("path");

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "public/uploads/leagues");
//     },

//     filename: (req, file, cb) => {
//         cb(
//             null,
//             Date.now() + path.extname(file.originalname)
//         );
//     }
// });

// const upload = multer({
//     storage,
//     limits: {
//         fileSize: 5 * 1024 * 1024
//     }
// });

// module.exports = upload;

// const multer = require("multer");
// const path = require("path");

// // League uploads
// const leagueStorage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "public/uploads/leagues");
//     },
//     filename: (req, file, cb) => {
//         cb(
//             null,
//             Date.now() + path.extname(file.originalname)
//         );
//     }
// });

// // Club uploads
// const clubStorage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "public/uploads/clubs");
//     },
//     filename: (req, file, cb) => {
//         cb(
//             null,
//             Date.now() + path.extname(file.originalname)
//         );
//     }
// });

// // Jersey Upload
// const jerseyStorage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "public/uploads/jerseys");
//     },
//     filename: (req, file, cb) => {
//         cb(
//             null,
//             Date.now() +
//             "-" +
//             Math.round(Math.random() * 1e9) +
//             path.extname(file.originalname)
//         );
//     }
// });

// const uploadLeague = multer({
//     storage: leagueStorage,
//     limits: {
//         fileSize: 5 * 1024 * 1024
//     }
// });

// const uploadClub = multer({
//     storage: clubStorage,
//     limits: {
//         fileSize: 5 * 1024 * 1024
//     }
// });

// const uploadJersey = multer({
//     storage: jerseyStorage,
//     limits: { fileSize: 5 * 1024 * 1024 }
// });

// module.exports = {
//     uploadLeague,
//     uploadClub,
//     uploadJersey
// };


const multer = require("multer");
const path = require("path");

// League uploads
const leagueStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/leagues");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }
});

// Club uploads
const clubStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/clubs");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }
});

// Jersey uploads
const jerseyStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/jerseys");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname)
        );
    }
});

// Payment proof uploads
const paymentProofStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/payments");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            "payment-" +
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname)
        );
    }
});

// Image file filter
const imageFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed."));

    }

};

const uploadLeague = multer({
    storage: leagueStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

const uploadClub = multer({
    storage: clubStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

const uploadJersey = multer({
    storage: jerseyStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

const uploadPaymentProof = multer({
    storage: paymentProofStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

module.exports = {
    uploadLeague,
    uploadClub,
    uploadJersey,
    uploadPaymentProof
};