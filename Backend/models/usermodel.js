import mongoose from "mongoose";    

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },  
  mobile:{
    type:String,
    required:true,
  } ,
  vehicle_number:
  {type:String,
    required: true,
    unique:true
  }                           
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;
