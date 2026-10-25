import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import toolRouter from './routes/tool.routes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req,res)=>{
    res.status(200).json({status: 'ok'})
})

app.use('/api/tools',toolRouter)

export default app;