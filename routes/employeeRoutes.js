const express=require("express")
const router=express.Router();

const {userProfile, updateUserProfile, getAllEmployees, getEmployee, updatingEmployee, deleteEmployee, searchEmployees, searchByDepartments, employeeStats, filterDeptsAvgSalary, deptStats}=require("../controllers/employeeControllers")
const authMiddleware=require("../middleware/authMiddleware")
const authorizeRoles=require("../middleware/roleMiddleware")
const validateObjectId=require("../middleware/validateObjectId")

console.log("Routing to employee DB")
router.get("/me", authMiddleware, authorizeRoles("admin","employee"), userProfile)
router.patch("/updateMe", authMiddleware, authorizeRoles("employee"), updateUserProfile)
router.get("/getAllEmployees",authMiddleware, authorizeRoles("admin"), getAllEmployees)
router.get("/getEmployee/:id", authMiddleware, authorizeRoles("admin"), validateObjectId, getEmployee)//This authenticates and authorizes the user before validating the requested employee ID.
router.patch("/updateEmployee/:id", authMiddleware, authorizeRoles("admin"), validateObjectId, updatingEmployee)
router.delete("/deleteEmployee/:id", validateObjectId, authMiddleware, authorizeRoles("admin"), deleteEmployee)
router.get("/searchEmployees", authMiddleware, authorizeRoles("admin"), searchEmployees)
router.get("/searchByDepartments", authMiddleware, authorizeRoles("admin"), searchByDepartments)
router.get("/employeeStats", authMiddleware, authorizeRoles("admin"), employeeStats)
router.get("/employeeStatsAvgSalary", authMiddleware, authorizeRoles("admin"), filterDeptsAvgSalary)
router.get("/deptStats", authMiddleware, authorizeRoles("admin"), deptStats)
// router.get("/findSalaryField/:id",authMiddleware, authorizeRoles("admin"), findSalaryField)

//Yahoo it is working based on roles. if we are not passing employee, then u are not able to access getEmployee. since you are passing roleMiddleware
console.log("data fetched successfully")
module.exports=router