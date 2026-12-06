const connectDB=require("./config/db")
const authRoutes=require("./routes/authRoutes")
require("dotenv").config();
const PORT=process.env.PORT || 5000;
const express=require("express")
const app=express()
app.use(express.json())

app.use("/api/auth", authRoutes)
app.get("/", (req, res)=>{
    res.send("Employee Management Chatbot is running")
})
const startServer=async()=>{
    await connectDB()
    app.listen(PORT, ()=>{
        console.log(`Server running on PORT: ${PORT} `)
    })
}
startServer();