const mongoose=require("mongoose")
const userSchema=new mongoose.Schema({ //Schema: Defines the structure of our user document.
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role:{
        type: String,
        enum: ["admin", "employee"],
        default: "employee"
    },
    department: {
        type: String,
        enum: ["Engineering", "HR", "Finance", "Marketing", "Sales", "Operations"],
        required: true
    }
},
{
    timestamps: true
})
const User=mongoose.model("User", userSchema);
//Model: Creates a model using the schema. We use this model to perform database operations.
module.exports=User;
//A Schema defines the structure and validation rules of a document, whereas a Model is created using that schema and provides methods to interact with the MongoDB collection."