const express=require("express")
const router=express.Router();

const {getAllEmployees, getEmployee, updatingEmployee, deleteEmployee, searchEmployees}=require("../controllers/employeeControllers")
const authMiddleware=require("../middleware/authMiddleware")
const authorizeRoles=require("../middleware/roleMiddleware")

console.log("Routing to employee DB")
router.get("/getAllEmployees",authMiddleware, authorizeRoles("admin"), getAllEmployees)
router.get("/getEmployee/:id", authMiddleware, authorizeRoles("admin"), getEmployee)
router.patch("/updateEmployee/:id", authMiddleware, authorizeRoles("admin"), updatingEmployee)
router.delete("/deleteEmployee/:id", authMiddleware, authorizeRoles("admin"), deleteEmployee)
router.get("/searchEmployees", authMiddleware, authorizeRoles("admin"), searchEmployees)

//Yahoo it is working based on roles. if we are not passing employee, then u are not able to access getEmployee. since you are passing roleMiddleware
console.log("data fetched successfully")
module.exports=router