const mongoose=require("mongoose")
const departmentSchema=new mongoose.Schema( //mongoose.Schema() defines the structure of a department document.
    {
        name: {
            type: String,
            required: true
        },
        location:{
            type: String,
            required: true
        }
    },
    {
        timestamps: true //automatically adds createdAt and updatedAt.
    }
)
departmentSchema.index(
    { name: 1, //include the department name in the index.
    location: 1 }, //include the location
    {unique: true}//prevents duplicate combinations
)//We should prevent that combination from being duplicated.
//Mongoose supports a compound unique index.
const Department=mongoose.model("Department", departmentSchema) //creates the Department model.
module.exports=Department //makes it available in other files