const User=require("../models/User")
const express=require("express")
const router=express.Router();

const {populateDepartment, departments}=require("../controllers/departmentController")

router.get("/getUserDeptDetails",populateDepartment )
router.get("/departments",departments )
module.exports=router