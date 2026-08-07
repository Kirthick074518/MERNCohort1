import bcrypt from "bcrypt";
import UserModel from "./user.model.js";
import { generateToken, generateVerificationToken } from "../auth.js";
import { sendVerificationEmail } from "../services/user-service/email.js";
 
// Ritesh is purely business logic .
export function ritesh(data,callback){
    bcrypt.hash(data.password, 10)
        .then((hashedPassword) => {
            const uservalidateddata = new UserModel({ ...data, password: hashedPassword })
            return uservalidateddata.save()
        })
        .then((result)=>{
            console.log("New user saved in db")
            // generate verification token and send verification email (non-blocking)
            try{
                const vtoken = generateVerificationToken({ id: result._id, email: result.email })
                sendVerificationEmail(result.email, vtoken).catch(err => console.log("Failed to send verification email", err))
            }catch(e){
                console.log("Verification token/email error", e)
            }

            callback(null,result)
        }).catch((error)=>{
            console.log("Error in saving user in db" , error)
            callback(error,null)
        })
 
}

export function markUserVerified(userId, callback){
    UserModel.findByIdAndUpdate(userId, { verified: true }, { new: true })
        .then((user) => callback(null, user))
        .catch((error) => callback(error, null))
}

export function getAllUsers(callback){
    UserModel.find({}, { password: 0 })
        .then((users)=>{
            callback(null, users)
        })
        .catch((error)=>{
            console.log("Error in fetching users", error)
            callback(error, null)
        })
}

export function loginUser(data, callback){
    UserModel.findOne({ email: data.email })
        .then((user)=>{
            if (!user) {
                callback(null, null)
                return
            }

            // disallow login if not verified
            if (!user.verified) {
                callback(null, { notVerified: true })
                return
            }

            bcrypt.compare(data.password, user.password)
                .then((isMatch)=>{
                    if (!isMatch) {
                        callback(null, null)
                        return
                    }

                    const userData = user.toObject()
                    delete userData.password
                    const token = generateToken({ id: user._id, email: user.email })
                    callback(null, { user: userData, token })
                })
                .catch((error)=>{
                    console.log("Error in password compare", error)
                    callback(error, null)
                })
        })
        .catch((error)=>{
            console.log("Error in login user", error)
            callback(error, null)
        })
}
 
// callbackfunctions common paradigm is error,result
