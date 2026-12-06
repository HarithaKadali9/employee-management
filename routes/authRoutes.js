const authMiddleware=require("../middleware/authMiddleware")
const {registerUser, loginUser}=require("../controllers/authController")

const express=require("express")
const router=express.Router();

router.post("/register", registerUser)
router.post("/login", loginUser)

router.get("/profile", authMiddleware, (req, res)=>{
    res.status(200).json({
        message: "You accessed a protected route",
        user:req.user
    })
})
module.exports=router;
//This defines the registration route and connects it to the controller.