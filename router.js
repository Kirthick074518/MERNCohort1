import express from "express"
import UserRoutes from "./user/index.js"
import BlogRoutes from "./blog/index.js"
 
let router = express.Router()
 
// APi's or Endpoints
// http://localhost:5000/user/ whatever endpoint is it should contain user in between to take it to user routes
router.use("/user", UserRoutes)
router.use("/blog", BlogRoutes)
 
 
export default router