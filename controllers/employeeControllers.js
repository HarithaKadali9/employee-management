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
            //findByIdAndUpdate takes 3 arguments: id, updateData(fields to update), options
            //new: true returns the updated document.
            //runValidators: true runs your schema validation during the update.
        ).select("-password") //exclude the password from the returned document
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

//Delete Employee Api
const deleteEmployee=async(req, res)=>{
    try{
        console.log("deleting existed employee")
        const userId=req.params.id;
        const deleteByUser=req.user.userId.toString()
        const fetchedUser=await User.findById(userId)
        if(!fetchedUser){
            return res.status(404).json({
                message: "User not found"
            })
        }
        if(deleteByUser===userId.toString()){
            return res.status(403).json({
                message: "you cannot delete yours"
            })
        }
        const deleteUser=await User.findByIdAndDelete(userId).select("-password");
        res.status(200).json({
            message: "Employee Deleted Successfully",
            deletedEmployee: deleteUser
        })
    }catch(err){
        res.status(500).json({
            message: "Internal server error"
        })
    }
}
module.exports={getAllEmployees, getEmployee, updatingEmployee, deleteEmployee}