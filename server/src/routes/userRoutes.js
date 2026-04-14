import express from 'express'
import mongoose from 'mongoose'
import User from '../models/userModel.js'

const router = express.Router()

const formatUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
})

const isValidUserId = (id) => mongoose.Types.ObjectId.isValid(id)

router.get('/', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })

        res.status(200).json(users)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

router.post('/', async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email, and password are required',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await User.findOne({ email: normalizedEmail })

        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' })
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
        })

        res.status(201).json(formatUser(user))
    } catch (error) {
        if (error.name === 'ValidationError') {
            const firstError = Object.values(error.errors)[0]
            return res.status(400).json({ message: firstError.message })
        }

        res.status(500).json({ message: error.message })
    }
})

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params
        const { name, email, password } = req.body

        if (!isValidUserId(id)) {
            return res.status(400).json({ message: 'Invalid user id' })
        }

        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email are required',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await User.findOne({ email: normalizedEmail })

        if (existingUser && existingUser._id.toString() !== id) {
            return res.status(409).json({ message: 'User already exists' })
        }

        const updateData = {
            name: name.trim(),
            email: normalizedEmail,
        }

        if (password) {
            updateData.password = password
        }

        const user = await User.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        })

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json(formatUser(user))
    } catch (error) {
        if (error.name === 'ValidationError') {
            const firstError = Object.values(error.errors)[0]
            return res.status(400).json({ message: firstError.message })
        }

        res.status(500).json({ message: error.message })
    }
})

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidUserId(id)) {
            return res.status(400).json({ message: 'Invalid user id' })
        }

        const user = await User.findByIdAndDelete(id)

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ message: 'User deleted successfully', _id: id })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

export default router
