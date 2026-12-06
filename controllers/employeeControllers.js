const User=require("../models/User")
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
}
module.exports={getAllEmployees, getEmployee}