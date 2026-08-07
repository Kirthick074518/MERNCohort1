// Handler functions for all user related api requests
 
// Contoller functions will not do the taskes but will take help of services for the actual implementation of tasks
 
import { ritesh, getAllUsers, loginUser as verifyLoginUser, markUserVerified } from "./user.service.js"
import { verifyRawToken } from "../auth.js"
 
export function registerUser(req,res){
 
    console.log("Req body" , req.body)
    ritesh(req.body, function(error,data){
        if(data){
            res.status(201).send({
                message:"User Registered"
            })
        }
        else{
            if(error && error.code==11000){
            res.status(409).send({ message:"Email already exists" })
            }
            else
            res.status(500).send({ message:"Server error" })
        }
       
    })
   
   
}

export function getAllUsersController(req,res){
    getAllUsers(function(error,data){
        if(data){
            res.status(200).send({ users: data })
        }
        else{
            res.status(500).send({ message:"Failed to fetch users" })
        }
    })
}

export function loginUser(req,res){
    const { email, password } = req.body

    if(!email || !password){
        return res.status(400).send({ message:"Email and password are required" })
    }

    verifyLoginUser({ email, password }, function(error,data){
        if(error){
            return res.status(500).send({ message:"Login failed" })
        }

        if(!data){
            return res.status(401).send({ message:"Invalid email or password" })
        }

        if(data.notVerified){
            return res.status(403).send({ message: "Email not verified. Check your inbox." })
        }

        res.status(200).send({ message:"Login successful", user: data.user, token: data.token })
    })
}

export async function verifyUser(req, res){
    const token = req.query.token
    if(!token){
        return res.status(400).send({ message: "Token is required" })
    }

    try{
        const decoded = await verifyRawToken(token)
        const userId = decoded.id
        markUserVerified(userId, function(error, user){
            if(error) return res.status(500).send({ message: "Verification failed" })
            if(!user) return res.status(404).send({ message: "User not found" })
            res.status(200).send({ message: "Email verified", user: { id: user._id, email: user.email, verified: user.verified } })
        })
    }catch(e){
        return res.status(400).send({ message: "Invalid or expired token" })
    }
}