const User=require("../models/User")
const Department=require("../models/Department")
const bcrypt=require("bcrypt")
const validator=require("validator")
const getAllEmployees=async(req, res, next)=>{
    try{
        console.log("Retriving all employees")
        const employees=await User.find({role:"employee"}).select("-password")
        res.status(200).json({
            message: "Employees retrived successfully",
            count: employees.length,
            employees
        })
    }catch(err){
        return next(err)
    }
}
const getEmployee=async(req, res, next)=>{
    try{
        const userId=req.params.id;
        console.log("Retriving single employee")
        const employee=await User.findById(userId); //Route parameter and req.params property must match
        console.log(employee)
        if(!employee){
            const err=new Error("Employee not found, this is from controller")
            err.statusCode=404
            return next(err);
        }
        res.status(200).json({
            message: "User fetched successfully",
            employee
        })
    }catch(err){
        return next(err)
    }
}
//viewProfile
const userProfile=async(req, res, next)=>{
    try{
        console.log("User profile", req.user);
        const userId=req.user.userId;
        const user = await User.findById(userId)
            .select("-password")
            .populate("department");

        if (!user) {
            const err = new Error("User not found");
            err.statusCode = 404;
            return next(err);
        }
        return res.status(200).json({
            message: "Your profile fetched successfully",
            user
        })
    }catch(err){
        return next(err)
    }
}
//can be able to update by employee
const updateUserProfile=async(req, res, next)=>{
    try{
        const userId=req.user.userId;
        const user=await User.findById(userId).select("+password")
        //what if the user was deleted after token issued
        if (!user) {
                const err = new Error("User not found");
                err.statusCode = 404;
                return next(err);
            }
        const {name, password, phoneNumber}=req.body;
        const updateData={};
        if(name!==undefined){
            if(typeof name!=="string" || !validator.isLength(name.trim(), {min: 3, max:15})){
                const err=new Error("Please enter a valid name")
                err.statusCode=400;
                return next(err)
            }
            
            updateData.name=name.trim()
        }
        if(password!==undefined){
            if(typeof password!=="string" || !validator.isStrongPassword(password, {
                minLength: 8, 
                maxLength:15,
                minUppercase:1,
                minLowercase: 1,
                minNumbers: 1,
                minSymbols: 1
            })){
                const err=new Error("Please enter a valid password")
                err.statusCode=400;
                return next(err)
            }            
            const isSamePassword=await bcrypt.compare(password, user.password)
            if(isSamePassword){
                const err=new Error("You cannot use the same password as before")
                err.statusCode=400;
                return next(err)
            }
            updateData.password=await bcrypt.hash(password, 10)
        }
        if(phoneNumber!==undefined){
            if(typeof phoneNumber!=="string" || !validator.isMobilePhone(phoneNumber, "en-IN")){
                const err=new Error("Please enter a valid Phone number")
                err.statusCode=400;
                return next(err)
            }
            updateData.phoneNumber=phoneNumber
        }

        if (Object.keys(updateData).length === 0) {
            const err = new Error("Please provide at least one valid field to update");
            err.statusCode = 400;
            return next(err);
        }

        const updateUser=await User.findByIdAndUpdate(userId, updateData, 
            {
                new: true,
                runValidators: true
            }
        ).select("-password").populate("department")
        return res.status(200).json({
            message: "Your profile updated successfully",
            updateUser,
        })

    }catch(err){
        return next(err)
    }
}
//updating employee by admin only

const updatingEmployee = async (req, res, next) => {
    try {
        console.log("Updating employee");

        const userId = req.params.id;

        const {
            name,
            password,
            phoneNumber,
            location,
            departmentName,
            salary
        } = req.body;

        // Check whether employee exists
        const fetchedUser = await User.findById(userId);

        if (!fetchedUser) {
            const err=new Error("User not found")
            err.statusCode=404;
            return next(err)
        }

        // Object containing only fields to update
        const updateData = {};

        // 1. Name validation
        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !validator.isLength(name.trim(), { min: 3, max: 15 })
            ) {
                const err=new Error("Name must contain 3 to 15 characters");
                err.statusCode=400;
                return next(err)
            }

            updateData.name = name.trim();
        }

        // 2. Password validation
        if (password !== undefined) {
            if (
                typeof password !== "string" ||
                !validator.isStrongPassword(password, {
                    minLength: 8,
                    maxLength: 15,
                    minUppercase: 1,
                    minLowercase: 1,
                    minNumbers: 1,
                    minSymbols: 1
                })
            ) {
                const err=new Error("Password must contain 8 to 15 characters, including uppercase, lowercase, number and symbol");
                err.statusCode=400;
                return next(err)
            }

            updateData.password = await bcrypt.hash(password, 10);
        }

        // 3. Phone number validation
        if (phoneNumber !== undefined) {
            if (
                typeof phoneNumber !== "string" ||
                !validator.isMobilePhone(phoneNumber, "en-IN")
            ) {
                const err=new Error("Please enter a valid Indian mobile number");
                err.statusCode=400;
                return next(err)
            }

            updateData.phoneNumber = phoneNumber;
        }

        // 4. Location validation
        if (location !== undefined) {
            if (
                typeof location !== "string" ||
                !validator.isLength(location.trim(), { min: 3, max: 15 })
            ) {
                const err=new Error("Location must contain 3 to 15 characters");
                err.statusCode=400;
                return next(err)
            }

            updateData.location = location.trim();
        }

        // 5. Department validation
        if (departmentName !== undefined || location !== undefined) {
            //check the type first, then trim the value.
            const departmentLocation =
                location !== undefined ? location.trim() : fetchedUser.location;

            const departmentNameToFind =
                departmentName !== undefined ? departmentName.trim() : null;

            if (
                departmentName !== undefined &&
                (typeof departmentName !== "string" || !departmentNameToFind)
            ) {
                const err=new Error("Please provide a valid department name");
                err.statusCode=400;
                return next(err)
            }

            // If department name is supplied, find the matching department
            if (departmentName !== undefined) {
                const department = await Department.findOne({
                    name: departmentNameToFind,
                    location: departmentLocation
                });

                if (!department) {
                    const err=new Error("Department not found")
                    err.statusCode=404;
                    return next(err)
                }

                updateData.department = department._id;
            }
        }

        // 6. Salary validation
        if (salary !== undefined) {
            const numericSalary = Number(salary);

            if (
                salary === "" ||
                !Number.isFinite(numericSalary) ||
                numericSalary < 0 ||
                numericSalary > 10000000
            ) {
                const error=new Error("Please enter a valid salary between 0 and 10000000")
                error.statusCode=400
                return next(error)
            }

            updateData.salary = numericSalary;
        }

        // 7. Check whether any field was provided
        if (Object.keys(updateData).length === 0) {
            const err=new Error("Please provide at least one valid field to update");
                err.statusCode=400;
                return next(err)
        }

        // 8. Update employee
        const updatingUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .select("-password")
        .populate("department");

        return res.status(200).json({
            message: "User details updated successfully",
            updatingUser
        });

    } catch (err) {
        console.error("Update employee error:", err);

        // Duplicate key error
        // if (err.code === 11000) {
        //     const duplicateField = Object.keys(err.keyPattern || {})[0];

        //     return res.status(409).json({
        //         message: `${duplicateField || "Field"} already exists`
        //     });
        // }

        return next(err)
    }
};


//Delete Employee Api
const deleteEmployee=async(req, res)=>{
    try{
        console.log("deleting existed employee")
        const userId=req.params.id;
        const deleteByUser=req.user.userId.toString()
        const fetchedUser=await User.findById(userId)
        if(!fetchedUser){
            const err=new Error("User not found")
            err.statusCode=404;
            return next(err)
        }
        if(deleteByUser===userId.toString()){
            //It makes the comparison explicit and handles cases where one value is a MongoDB ObjectId and the other is a string
            const err=new Error("you cannot delete yours")
            err.statusCode=404;
            return next(err)

        }
        const deleteUser=await User.findByIdAndDelete(userId).select("-password");
        res.status(200).json({
            message: "Employee Deleted Successfully",
            deletedEmployee: deleteUser
        })
    }catch(err){
        return next(err)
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
            const err=new Error("Please provide a search value")
            err.statusCode=404;
            return next(err)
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
        return next(err)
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
const employeeStats=async(req, res, next)=>{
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
        // var deptDoc=[]
        // for(const dept of deptList){
        //     const count=await User.countDocuments({
        //         department: dept, role: "employee"
        //     })
        //     deptDoc.push({
        //         department: dept,
        //         employeeCount: count
        //     })
        // }
        const departmentFilter=await User.aggregate([
            //Each aggregation stage must be an object inside the array.
            {
                $match: {
                    role: "employee",
                }
            },
            {
                $group: {
                    _id: "$department", //Without $, MongoDB treats "department" as a literal string.
                    employeeCount: {
                        $sum: 1 //$sum: 1 Now MongoDB counts how many documents are present in each group.
                        //Why 1? Because MongoDB processes each document in that group and adds 1 for every document.
                    }

                }
            },
            {
                $sort: {
                    _id: 1 //sorts the departments in ascending order. 1 means ascending and -1 means descending.
                }
            },
            {
                $project: {
                    _id: 0, //Don't show the grouping _id.
                    department: "$_id", //- department: "$_id" →
                    employeeCount: 1 //Keep the employee count field.
                }
            }
        ]);
        //Stage	Purpose
        // $match	Filters only employees
        // $group	Groups employees by department
        // $sum: 1	Counts employees in each group
        // $sort	Sorts departments alphabetically
        // $project	Renames _id to department
        return res.status(200).json({
            message: "Employee Statistics",
            totalEmployees,
            totalDepartments,
            departments: departmentFilter
        })
    }catch(err){
        console.log("Error occured while finding statics", err);
        return next(err)
    }
}
//Return how many members in each departments and their average salary:
const filterDeptsAvgSalary=async(req, res, next)=>{
    console.log("Haritha")
    try{
        console.log("Counting average salary in each department")
        const [totalEmployees, departmentStats]=await Promise.all([ //instead of waiting for the first operation to finish before starting the second, Promise.all() executes them concurrently.
            User.countDocuments({role: "employee"}),
            User.aggregate([
                {
                    $match: {
                        role: "employee"
                    }
                },
                {
                    $group: {
                        _id: "$department",
                        totalEmployees: {
                            $sum: 1
                        },
                        averageSalary: {
                            $ceil: {
                                $avg: "$salary"//First calculate the average, then round that result upwards.
                            }
                        }
                    }
                },
                //If you want to sort by averageSalary, $sort must come after $group, because averageSalary is created during grouping.
                { //$sort needs a field name and sorting direction.
                    $sort:{
                        averageSalary: -1
                    }
                },
                { //it is used to select or remove or rename
                    $project:{
                        _id: 0,
                        department: "$_id",
                        totalEmployees: 1,
                        averageSalary: 1
                    }
                }
        ])
        ])
        const totalDepartments=departmentStats.length;
        if(totalEmployees===0){
            return res.status(200).json({
                message: "No such employees found",
                totalEmployees: 0,
                totalDepartments: 0,
                departmentStats: "No Employee stats found"
            })
        }
        return res.status(200).json({
            message: "counted employees in each department along with their average salary",
            totalEmployees,
            totalDepartments,
            DepartmentsStatistics: departmentStats

        })
    }catch(err){
        console.log("Error occured: ", err)
        return next(err)
    }
}
// const findSalaryField=async(req, res)=>{
//     try{
//         const userId=req.params.id
//         const userSalary=await User.findById(userId).select("salary")
//         return res.status(200).json(userSalary)
//     }catch(err){
//         console.log("unable to find salary field", err)
//         return res.status(500).json({"err": err})
//     }
// }

//getting department details
const deptStats=async(req, res, next)=>{
    try{
        const [totalEmployees, deptStatistics]=await Promise.all([
            User.countDocuments({role: "employee"}),
            User.aggregate([
                {
                    $match:{
                        role: "employee"
                    },
                },
                {
                    $group:{
                        _id: "$department",
                        totalEmployees: {
                            $sum: 1
                        }
                    }
                },
                {
                    $project:{
                        _id: 0,
                        totalEmployees: 1
                    }
                }
            ])
        ])
        if(totalEmployees==0){
            const err=new Error("There are no employees in Database")
            err.statusCode=404;
            return next(err)
        }
       
        const totalDepartments=deptStatistics.length;
        if(deptStatistics.length==0){
            const err=new Error("There are no departments")
            err.statusCode=404;
            return next(err)
        }
        return res.status(200).json({
            message: "deptStatistics is caluculated successfully",
            totalEmployees,
            totEmpInDept,
            totalDepartments
        })
    }catch(err){
        console.log("Error occured", err)
        return next(err)
    }
}
module.exports={userProfile, updateUserProfile, getAllEmployees, getEmployee, updatingEmployee, deleteEmployee, searchEmployees, searchByDepartments, employeeStats, filterDeptsAvgSalary, deptStats}