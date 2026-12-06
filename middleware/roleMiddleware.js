const authorizeRoles=(...allowedRoles)=>{
    return (req, res, next)=>{
        const role=req.user.role;
        const isAllowed=allowedRoles.includes(role)
        if(!isAllowed){
            return res.status(403).json({
                message: "Access denied. You don't have permission to perform this action"
            })
        }
        next()
    }
}
module.exports=authorizeRoles