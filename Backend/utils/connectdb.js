import mongoose from "mongoose"

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            family: 4
        })
        console.log("Database connected")
    } catch (error) {
        console.log("Database connection error:", error)
    }
}

export default connectDb