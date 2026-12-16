const mongoose=require("mongoose")
const validator=require("validator")
const userSchema=new mongoose.Schema({ //Schema: Defines the structure of our user document.
    name: {
        type: String,
        trim: true,
        required: [true, "Name is required"],
        minlength: [3, "Name must contain atleast 3 characters"],
        maxlength: [15, "Name cannot exceed 15 characters"],
        validate: {
            validator: (value)=> value.trim().length>0,
            message: "Name cannot contain only spaces"
        }
    },
    email: {
        type: String,
        required:[ true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: (email)=>validator.isEmail(email), 
            message: "Please enter a valid email address"
        }
    },
    password: {
        type: String,
        minlength: 8,
        //maxlength:15 // Validate password strength before bcrypt hashing; don't set /maxlength in schema because bcrypt hash is 60 characters.
        required: [true, "Password is required"],
        // Password strength is checked in the controller
        // before bcrypt hashing.since it will get brcypted hashed password while storing in DB
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone number is required"],
        validate: {
            validator: (phone)=>validator.isMobilePhone(phone, "en-IN"),
            message: "Please enter a valid Indian mobile number"
        }
    },
    role:{
        type: String,
        enum: ["admin", "employee"],
        default: "employee"
    },
    department: {
        type: mongoose.Schema.Types.ObjectId, //ObjectId tells Mongoose that this field stores an ObjectId
        ref: "Department", //ref: "Department" tells Mongoose that this ObjectId refers to a document in the Department model
        required: [true, "Department is required"]//Makes the department field mandatory when validating a document.
    },
    location: {
        type: String,
        required: true,
        minlength: [3, "Location must contain at least 3 characters"],
        maxlength: [15, "Location cannot exceed 15 characters"],
        trim: true
    },
    salary:{
        type: Number,
        min: [0, "Salary cannot be negative"],
        max: [10000000, "Salary exceeds the maximum limit"]
    }
},
{
    timestamps: true
})
const User=mongoose.model("User", userSchema);
//Model: Creates a model using the schema. We use this model to perform database operations.
module.exports=User;
//A Schema defines the structure and validation rules of a document, whereas a Model is created using that schema and provides methods to interact with the MongoDB collection."