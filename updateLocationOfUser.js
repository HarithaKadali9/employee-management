const mongoose=require("mongoose")
const User=require("./models/User")
require("dotenv").config()
const updateLocationOfUser=async()=>{
   try{
        await mongoose.connect(process.env.MONGO_URI);
        const result=await User.bulkWrite([
            {
                updateOne: {
                    filter: { email: "rupa@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "chidhumula@gmail.com"},
                    update: {
                        $set: {location: "Hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "madikuntawar@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "tammi@gmail.com"},
                    update: {
                        $set: {location: "Hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "gubbala@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "jinka@gmail.com"},
                    update: {
                        $set: {location: "hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "marla@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "dommeti@gmail.com"},
                    update: {
                        $set: {location: "hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "pithani@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "dommetik@gmail.com"},
                    update: {
                        $set: {location: "Hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "dommetib@gmail.com"},
                    update: {
                        $set: {location: "bangalore"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "chelluboina@gmail.com"},
                    update: {
                        $set: {location: "Hyderabad"}
                    }
                }   
            },
            {
                updateOne: {
                    filter: { email: "kadalia@gmail.com"},
                    update: {
                        $set: {location: "Bangalore"}
                    }
                }   
            }
            
        ])
        console.log("Matched", result.matchedCount)
        console.log("Modified", result.modifiedCount)
    }catch(err){
        console.log("error occured", err)
    }finally{
        await mongoose.connection.close();
    }
}
updateLocationOfUser()
//Since every employee has a different location, we have two approaches:
// - bulkWrite() – performs multiple different update operations in one database call.
// - updateOne() inside a loop – updates each employee individually.
//$set updates the specified field without replacing the entire document.