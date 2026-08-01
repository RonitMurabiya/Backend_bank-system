const mongoose = require("mongoose")

async function connectDB() {
    try{
        await mongoose.connect(process.env.MONGO_DB)
        console.log("Database connected successful");
    }
    catch(err){
        console.log("Database connection failed");
        process.exit(1)
    }
}

module.exports = connectDB