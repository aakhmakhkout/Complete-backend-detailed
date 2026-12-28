import mongoose from "mongoose";
import { DB_NAME } from "./src/constants";
import {app} from "./src/app"

const port = process.env.PORT

(async ()=> {
    try {
        await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        app.on("error", (error)=> {
            console.log(error)
            throw error
        })
        app.listen(port, ()=> {
            console.log(`server running on Port ${port}`)
        })
    }
    catch(err) {
        console.log(err)
        throw err
    }
})()