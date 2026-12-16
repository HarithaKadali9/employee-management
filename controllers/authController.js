const User=require("../models/User")
const Department=require("../models/Department")

const mongoose=require("mongoose")
const bcrypt=require("bcrypt") 
const jwt=require("jsonwebtoken")
const validator=require("validator")

const registerUser=async(req, res, next)=>{
    try{
        const {name, email, password,phoneNumber, departmentName,location, salary}=req.body;
        //removing role to prevent from registering as admin. so its default value will be employee
        if(!name || !email || !password || !phoneNumber || !departmentName || !location || salary===undefined || salary===null){
            const err=new Error("Please provide the necessary details")
            err.statusCode=400;
            return next(err)
        }
        //Name validation
        if(typeof name!=="string" || !name.trim()){
            const err=new Error("Name cannot be empty or contain only spaces")
            err.statusCode=400;
            return next(err)
        }else if(!validator.isLength(name.trim(), {
            min: 3, max: 15
        })){
            const err=new Error("Name must contain 3 to 15 characters")
            err.statusCode=400;
            return next(err)     
        }
        //Email validation:
        if(typeof email !=="string" || !validator.isEmail(email.trim())){
            const err=new Error("Please enter a valid email address")
            err.statusCode=400;
            return next(err)
        }

        //Password validation:
        if(typeof password!=="string" || !validator.isStrongPassword(password, {
            minLength: 8, 
            maxLength: 15,
            minUppercase: 1,
            minLowercase: 1,
            minNumbers: 1,
            minSymbols: 1
        })){
            const err=new Error("Password must contain at least 8 characters, including uppercase, lowercase, number and symbol")
            err.statusCode=400;
            return next(err)
        }

        //phone number validation
        if(typeof phoneNumber!=="string" || !validator.isMobilePhone(phoneNumber, "en-IN")){
            const err=new Error("Please enter a valid phone number")
            err.statusCode=400;
            return next(err)
        }
        
        //location validation
        
            if(typeof location!=="string" || !validator.isLength(location.trim(), {min: 3, max: 15})){
                const err=new Error("Location must contain 3 to 15 characters")
                err.statusCode=400;
                return next(err)
            }
        //check whether department exists or not
        //find returns an array of departments
        if (
            typeof departmentName !== "string" ||
            !departmentName.trim()
        ) {
            const err = new Error("Please provide a valid department name");
            err.statusCode = 400;
            return next(err);
        }
        const department=await Department.findOne({
            name: departmentName.trim(),
            location: location.trim()
        });
        if(!department){
            const err=new Error("Department not found")
            err.statusCode=400;
            return next(err)
        }

        //salary validation
        const numericSalary=Number(salary)
            if(salary==="" || !Number.isFinite(numericSalary) || numericSalary<0 || numericSalary>10000000){
                const err=new Error("Please enter a valid salary")
                err.statusCode=400;
                return next(err)
            }
        
        //check duplicate email existed or not
        const emailinput=email.trim().toLowerCase();
        const existingUser=await User.findOne({email: emailinput}); //asynchronous operation. That's why it is used await here
        if(existingUser){
            const err=new Error("Email already exists")
            err.statusCode=409;//Duplicate status code
            return next(err)
        }
        const hashedPassword=await bcrypt.hash(password, 10) //10rounds-means that much security provided

        //creating user
        const user=await User.create({
            name: name.trim(),
            email: emailinput,
            password: hashedPassword,
            phoneNumber,
            department: department._id,
            location: location.trim(),
            salary: numericSalary
        })
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name, 
                email: user.email, 
                phoneNumber: user.phoneNumber,
                department: department.name,
                location: user.location,
                salary: user.salary
            }
        })
    }catch(err){
        console.error("Registration error: ",err);
        return next(err)
    }
}

const loginUser=async(req, res, next)=>{
    try{
        console.log("login api starts")
        const {email, password}=req.body;
        //Check required fields
        if(!email || !password){
            const err=new Error("email and password are required")
            err.statusCode=400;
            return next(err)
        }
        //validate email
        if(typeof email!=="string" || !validator.isEmail(email.trim())){
            const err=new Error("Please enter a valid email address")
            err.statusCode=400;
            return next(err)
        }
        if(typeof password!=="string" || validator.isEmpty(password)){
            const err=new Error("Please enter valid password")
            err.statusCode=400;
            return next(err)
        }
        // Find user by email
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        // Check whether user exists
        if (!existingUser) {
            const err = new Error("Invalid email or password");
            err.statusCode = 401;
            return next(err);
        }

        // Compare entered password with hashed password
        const isPasswordMatch = await bcrypt.compare(password, existingUser.password);

        if (!isPasswordMatch) {
            const err = new Error("Invalid email or password");
            err.statusCode = 401;
            return next(err);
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
        return next(err)
    }
}
module.exports= {registerUser, loginUser}