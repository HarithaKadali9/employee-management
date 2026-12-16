const errorMiddleware=(err, req, res, next)=>{
    console.log(err);
    let statusCode=err.statusCode || 500; //since statusCode is being changing
    //But not every error needs to be manually assigned a status code.
    if(err.name==="ValidationError"){
        statusCode=400
    }
    if(err.name==="CastError") statusCode=400;
    //Mongoose identifies the error, but our error middleware assigns the HTTP status code
    if(err.code===11000) statusCode=409
    return res.status(statusCode).json({
        message:(err.message || "Internal server error") + "This is from errorMiddleware"
    })
}
module.exports=errorMiddleware
//Not every 404 or 403 is automatically generated. We must create and pass those errors when the corresponding situation occurs.