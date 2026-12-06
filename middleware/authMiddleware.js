const jwt=require("jsonwebtoken")
const authMiddleware=(req, res, next)=>{
    try{
        //getting token from request header
        const authHeader=req.headers.authorization;;
        //check whether token exists or not
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message: "Access Denied. No token provided."
            })
        }
        //Extracting token
        const token=authHeader.split(" ")[1];
        //split(" ") creates an array: ["Bearer", "eyJhbGciOiJIUzI1Ni..."]
        //verify token
        const decoded=jwt.verify(token, process.env.JWT_SECRET);
        //stores the decoded user details in request
        req.user=decoded;
        next()//This allows the request to continue to the next middleware or controller.
    }catch(err){
        return res.status(401).json({
            message: "Invalid or expired",
            err: err
        })
    }
}
module.exports=authMiddleware;