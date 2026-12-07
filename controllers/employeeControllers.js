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
        let {name, password, department}=req.body; //you can't use const here-it doesn't allows reassignment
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
        if(department===undefined){
            return res.status(403).json({
                message: "department required"
            })
        }else{
            updateData.department=department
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
            //It makes the comparison explicit and handles cases where one value is a MongoDB ObjectId and the other is a string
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
//Search Employees
const searchEmployees=async(req, res)=>{
    try{
        let {search, page, limit}=req.query;
        //page and limit are strings. so before using them we should convert into numbers
        page=Math.max(parseInt(page) || 1, 1)
        limit=Math.min(Math.max(parseInt(limit) || 5, 1), 100)
        //calculate skip
        const skip=(page-1)*limit;

        //validate search parameter
        if(!search || !search.trim()){
            return res.status(400).json({
                message: "Please provide a search value"
            })
        }
        //calucalate search filter
        const searchFilter={
            role: "employee",
            $or: [
                {
                    name: {
                        $regex: search.trim(),
                        $options: "i" //i stands for case-insensitive.
                    }
                },
                {
                    email: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                },
                {
                    department: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                }

            ]
        }
        //fetch and count employees
        const [fetchedEmployees, totalEmployees]=await Promise.all([
            User.find(searchFilter)
            .select("-password")
            .skip(skip)
            .limit(limit),

            User.countDocuments(searchFilter)
        ])
        //calculate total pages
        const totalPages=Math.ceil(totalEmployees/limit)
        //chceck whether employees exist 
        if(fetchedEmployees.length===0){
            return res.status(200).json({
                message: "No employee found with your search",
                totalEmployees: 0,
                currentPage: page,
                totalPages:0,
                employees: []
            })
        }
        return res.status(200).json({
            message: "Employees found with search parameter",
            totalEmployees,
            currentPage: page,
            totalPages,
            limit,
            employees: fetchedEmployees
        })
    }catch(err){
        console.log("Search Employee error: ", err.message)
        return res.status(500).json({            
            message: "Internal server error"
        })
    }
}

const searchByDepartments=async(req, res)=>{
    try{
        console.log("Departments searching")
        //extracting fields from queryparams
        let {search, page, limit}=req.query;
        if(!search || !search.trim){
            return res.status(403).json({
                message: "search should not be empty"
            })
        }
        page=Math.min(parseInt(page) || 1, 1);
        limit=Math.min(Math.max(limit, 5), 100);
        let skip=(page-1)*limit
        //search filter
        const searchFilter={
            role: "employee",
            $or: [
                {
                    department: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                }
            ]
        }
        const [fetchDocuments, totalEmployees]=await Promise.all([
            User.find(search).select("-password").skip(skip).limit(limit),
            User.countDocuments(search)
        ])
        const totalPages=Math.ceil(totalEmployees/page)
        if(fetchDocuments.length===0){
            return res.status(200).json({
                message: "No employees found with your search",
                totalEmployees: 0,
                currentPage: page,
                totalPages: 0,
                employees: []
            })
        }
        return res.status(200).json({
            message: "Employees found successfully",
            totalEmployees,
            currentPage: page,
            totalPages, 
            limit,
            employees: fetchEmployees
        })
    }catch(err){
        console.log("Searching department error: ", err.message)
        res.status(500).json({
            message: "Internal server error"
        })
    }
}
//employee statistics: totalEmployees, departments, engineering, hr
const employeeStats=async(req, res)=>{
    try{
        console.log("Employee Statistics");
        const deptList=await User.distinct("department", {
            role: "employee"
        })
        const [totalEmployees, totalDepartments]=await Promise.all([
            User.countDocuments({role: "employee"}),
            Promise.resolve(deptList.length)
        ]);
        //countDocuments expect a filter object    
        var deptDoc=[]
        for(const dept of deptList){
            const count=await User.countDocuments({
                department: dept, role: "employee"
            })
            deptDoc.push({
                department: dept,
                employeeCount: count
            })
        }
        return res.status(200).json({
            message: "Employee Statistics",
            totalEmployees,
            totalDepartments,
            departments: deptDoc
        })
    }catch(err){
        console.log("Error occured while finding statics", err);
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}
module.exports={getAllEmployees, getEmployee, updatingEmployee, deleteEmployee, searchEmployees, searchByDepartments, employeeStats}