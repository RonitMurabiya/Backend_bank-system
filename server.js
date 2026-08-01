require("dotenv").config()
const app = require("./src/app")

const connectDB = require("./src/db/db")

connectDB()

app.listen(5000,()=>{
    console.log("server listening at port 5000");
})