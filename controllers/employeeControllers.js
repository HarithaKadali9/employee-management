const User=require("../models/User")
const bcrypt=require("bcrypt")
const getAllEmployees=async(req, res)=>{
    try{
        console.log("Retriving all employees")
        const employees=await User.find({role:"employee"}).select("-password")
        res.status(200).json({
            message: "Employees retrived successfully",
            count: employees.length,
            employees
        })
    }catch(err){
        res.status(500).json({
            message: "Internal server error"
        })
    }
}
const getEmployee=async(req, res)=>{
    try{
        const userId=req.params.id;
        console.log("Retriving single employee")
        const employee=await User.findById(userId); //Route parameter and req.params property must match
        console.log(employee)
        if(!employee){
            return res.status(404).json({
                message: "Employee not found"
            })
        }
        res.status(200).json({
            message: "User fetched successfully",
            employee
        })
    }catch(err){
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

//updating employee by admin only
const updatingEmployee=async(req, res)=>{
    try{
        console.log("updating employee")
        const userId=req.params.id;
        let {name, password}=req.body; //you can't use const here-it doesn't allows reassignment
        const fetchedUser=await User.findById(userId);
        if(!fetchedUser){
            return res.status(404).json({
                message: "User not found"
            })
        }
        //create an object containing only fields to update
        const updateData={};
        if(name!==undefined){
            updateData.name=name;
        }
        //Hash the password only if new password provided
        if(password){
            updateData.password=await bcrypt.hash(password, 10)
        }
        const updatingUser=await User.findByIdAndUpdate(
            userId, 
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select("-dpasswor")
        res.status(200).json({
            message: "User details updated successfully",
            updatingUser
        })
    }catch(err){
        console.log("Update employee error: ", err.message)
        res.status(500).json({
            message: "Internal Server error"
        })
    }
}
module.exports={getAllEmployees, getEmployee, updatingEmployee}