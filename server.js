const connectDB=require("./config/db")
const errorMiddleware=require("./middleware/errorMiddleware")
const authRoutes=require("./routes/authRoutes")
const employeeRoutes=require("./routes/employeeRoutes")
const departmentRoutes=require("./routes/departmentRoutes")

require("dotenv").config();
const PORT=process.env.PORT || 5000;
const express=require("express")
const app=express()
app.use(express.json())

app.use("/api/auth", authRoutes)
app.use("/api/employees", employeeRoutes)
app.use("/api/departments", departmentRoutes)

app.get("/", (req, res)=>{
    res.send("Employee Management Chatbot is running")
})
app.use((req, res, next)=>{
    const err=new Error("Route not found")
    err.statusCode=404;
    return next(err);
})//This ensures requests to nonexistent endpoints also reach your centralized error handler
app.use(errorMiddleware)
const startServer=async()=>{
    await connectDB()
    app.listen(PORT, ()=>{
        console.log(`Server running on PORT: ${PORT} `)
    })
}
startServer();