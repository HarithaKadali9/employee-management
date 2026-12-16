const Department=require("./models/Department")
const mongoose=require("mongoose")
require("dotenv").config()
const connectDB=async()=>{
    try{   
        await mongoose.connect(process.env.MONGO_URI)     
        const runCommand=await Department.insertMany([
            {name: "Engineering", location: "Hyderabad"},
            {name: "Engineering", location: "Bangalore"},
            {name: "HR", location: "Hyderabad"},
            {name: "HR", location: "Bangalore"},
            {name: "Sales", location: "Hyderabad"},
            {name: "Sales", location: "Bangalore"},
            {name: "Operations", location: "Hyderabad"},
            {name: "Operations", location: "Bangalore"},
            {name: "Marketing", location: "Hyderabad"},
            {name: "Marketing", location: "Bangalore"},
            {name: "Finance", location: "Hyderabad"},
            {name: "Finance", location: "Bangalore"}])//passing array of objects
            console.log("Departments seeded successfully");
    }catch(err){
        console.log("Failed seeding department details", err)
    }finally{
        await mongoose.connection.close()
        //mongoose.connection represents the active connection.
        //mongoose manages the connection.
    }
}
connectDB()