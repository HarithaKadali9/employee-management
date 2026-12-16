const User=require("../models/User")
const Department=require("../models/Department")
const populateDepartment=async(req, res, next)=>{
    try{
        const userDetails=await User.find().populate("department").select("-password")//field name in use schema
        return res.status(200).json({
            message: "User details along with their department",
            NoOfRecords: userDetails.length,
            userDetails
        })
    }catch(err){
       console.log(err)
       return next(err)
    }
}

//getting all departments
const departments=async(req, res, next)=>{
    try{
        const data=await Department.find();
        return res.status(200).json({
            message: "Departments fetched successfully",
            data
        })
    }catch(err){
       return next(err)
    }
}
module.exports={populateDepartment, departments}