import express from "express"
import { registerUser, getAllUsersController, loginUser, verifyUser } from "./user.controller.js"
 
let router = express.Router()
 
// APi's or Endpoints
router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/all", getAllUsersController)
router.get("/verify", verifyUser)
 
 
export default router