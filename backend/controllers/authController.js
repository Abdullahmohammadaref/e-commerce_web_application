import User from '../models/user.model.js'

import bcrypt from "bcrypt";

// handles authentication with encrypted passwords
export const loginUser = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.body.username })
        if (!user) {
            res.status(404).json({ message: 'Incorrect username' })
        } else {
            const passwordMatch = await bcrypt.compare(req.body.password, user.password)
            if (passwordMatch) {
                const userData = {
                    _id: user._id,
                    username: user.username,
                    isAdmin: user.isAdmin
                }
                res.status(200).json({ user: userData })
            } else {
                res.status(404).json({ message: 'Incorrect password' })
            }
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const registerUser = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.body.username })
        if (user) {
            res.status(404).json({ message: 'Username already exists' })
        } else {
            req.body.password = await bcrypt.hash(req.body.password, 10)
            const newUser = await User.create(req.body)
            const userData = {
                _id: newUser._id,
                username: newUser.username,
                isAdmin: newUser.isAdmin
            }
            res.status(201).json({ user: userData })
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}