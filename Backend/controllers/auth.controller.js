
import UserModel from "../models/user.model.js"
import { getToken } from "../utils/token.js"

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
}

export const googleAuth = async (req, res) => {
    try {
        const { name, email } = req.body

        let user = await UserModel.findOne({ email })

        if (!user) {
            user = await UserModel.create({
                name,
                email
            })
        }

        const token = await getToken(user._id)

        res.cookie("token", token, cookieOptions)

        return res.status(200).json(user)

    } catch (error) {
        return res.status(500).json({
            message: `googleSignup Error | ${error}`
        })
    }
}

export const logOut = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        })

        return res.status(200).json({
            message: "LogOut Successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: `LogOut Error ${error}`
        })
    }
}
