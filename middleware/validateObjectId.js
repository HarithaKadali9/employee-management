const mongoose=require("mongoose")
const validateObjectId=(req, res, next)=>{
        const objectId=req.params.id;
        if(!mongoose.Types.ObjectId.isValid(objectId)){
            const err=new Error("Invalid Object ID")
            err.statusCode=400;
            return next(err)
        }
        next();
    
}
module.exports=validateObjectId
//You don't need a try/catch here because this validation itself is synchronous and doesn't require database access.