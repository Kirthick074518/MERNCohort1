import Mongoose from "mongoose";
 
 
const UserSchema = new Mongoose.Schema({
    email:{type:String,required:true,unique:true},
    name:{type:String,required:true},
    password:{type:String,required:true},
    verified:{type:Boolean,default:false},
    createdat:{type:Date,default:new Date()}
})
 
const UserModel = Mongoose.model("users", UserSchema)
// Line 10 is usermodel is now responsing for users collection and ensuring validation of userschema on users collection
 
export default UserModel