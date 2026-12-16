const User=require("./models/User")
const Department=require("./models/Department")
const mongoose=require("mongoose")
require("dotenv").config()
const migratingData=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("data migrating started")
        const userDetails=await User.find();
        for(const user of userDetails){
            const deptDetails=await Department.findOne({department: user.department}) //instead of passing user, pass user.department
            if(!deptDetails){
                console.log("Department not found: ", user.department)
                continue
            }
            user.department=deptDetails._id
            await user.save() 
        }
    }catch(err){
        console.log(err, "Error occured")
    }finally{
        await mongoose.connection.close() //if you don't use await for database operations, your connection might close before those operations finish.
        console.log("closing mongoose connection")
    }
}
migratingData()