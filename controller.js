import fs from "fs/promises"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const usersFilePath = path.join(__dirname, "files", "users.json")
const downloadFilePath = path.join(__dirname, "files", "notes.txt")

async function readUsers() {
    try {
        const data = await fs.readFile(usersFilePath, "utf8")
        return JSON.parse(data)
    } catch (error) {
        if (error.code === "ENOENT") {
            await fs.writeFile(usersFilePath, "[]", "utf8")
            return []
        }
        throw error
    }
}

async function writeUsers(users) {
    await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), "utf8")
}

export function ananya(request,response){
    console.log("ip address" , request.ip)
    console.log(".............")
  response.send("Hello There!!!!")
}
export function krithick(req,res){
    console.log("Req body" , req.body)
    res.send({
        message:"User Registered"
    })
 
}
export let vivek= (req,res)=>{
    console.log("From here will download our file into client's browser")
    res.download(downloadFilePath)
}
export let ashu = (req,res)=>{
    var userid = req.params.userid
    console.log("find details for this user and send it back in response", userid)
    res.send("Details will be sent to ur email")
}
export let lavish= (req,res)=>{
    console.log("req query" , req.query)
    res.send("Lerning url query string")
}

export async function addUsers(req, res) {
    try {
        const newUser = req.body

        if (!newUser || typeof newUser !== "object") {
            return res.status(400).json({ message: "Please send user data in JSON format" })
        }

        const users = await readUsers()
        users.push(newUser)
        await writeUsers(users)

        res.status(201).json({
            message: "User added successfully",
            user: newUser
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Unable to save user" })
    }
}

export async function getUsers(req, res) {
    try {
        const users = await readUsers()
        res.json({ users })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Unable to read users" })
    }
}