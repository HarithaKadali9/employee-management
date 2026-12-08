const User=require("../models/User")
const bcrypt=require("bcrypt") 
const jwt=require("jsonwebtoken")
const registerUser=async(req, res)=>{
    try{
        const {name, email, password, department, salary}=req.body;
        //removing role to prevent from registering as admin. so its default value will be employee
        if(!name || !email || !password || !department || !salary){
            return res.status(400).json({
                message: "Please provide the necessary details"
            })
        }
        const existingUser=await User.findOne({email}); //asynchronous operation. That's why it is used await here
        if(existingUser){
            return res.status(409).json({
                message: "Email already exists"
            })
        }
        const hashedPassword=await bcrypt.hash(password, 10) //10rounds-means that much security provided

        //creating user
        const user=await User.create({
            name, email, password: hashedPassword, department, salary
        })
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name, 
                email: user.email, 
                role: user.role,
                department:user.department,
                salary: user.salary
            }
        })
    }catch(err){
        console.error(err);
        res.status(500).json({
            message: "Server error"
        });
    }
}

const loginUser=async(req, res)=>{
    try{
        console.log("login api starts")
        const {email, password}=req.body;
        //Check required fields
        if(!email || !password){
            return res.status(400).json({
                message: "email and password are required"
            })
        }
        //Find user by email
        const existingUser=await User.findOne({email})
        if(!existingUser){
            return res.status(400).json({
                message: "User not found"
            })
        }

        //Compare entered password with hashed password
        const isPasswordMatch=await bcrypt.compare(password, existingUser.password)
        if(!isPasswordMatch){
            return res.status(401).json({
                message: "Invalid password or email"
            })
        }

        //Generating token:
        const token=jwt.sign(
            {
                userId: existingUser._id,
                role: existingUser.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        )
        return res.status(200).json({
            message: "Login Successfull",
            token: token,
            user:{
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role,
                department: existingUser.department
            }
        })
    }catch(err){
        console.log(err)
        return res.status(500).json({
            message: "server error"
        })
    }
}
module.exports= {registerUser, loginUser}