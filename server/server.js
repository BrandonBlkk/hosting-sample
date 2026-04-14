import express from 'express'
import dotenv from 'dotenv'
import connectDB from './src/config/db.js'
import userRoutes from './src/routes/userRoutes.js'

dotenv.config()

const PORT = process.env.PORT || 5000
const app = express()

// Middleware
app.use(express.json())

// Routes
app.use('/api/users', userRoutes)

// 404 handler
app.use((req, res) => {
    res.status(404).send('404')
})

const startServer = async () => {
    try {
        await connectDB()
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT} and connected to MongoDB!`)
        })
    } catch (error) {
        console.error(`Error: ${error.message}`)
        process.exit(1)
    }
}

startServer()
