import "dotenv/config"
// import {app} from "./src/app.js"
import connectDB from "./src/db/db.js";
const port = process.env.PORT || 8000

connectDB()
.then(()=> {
    app.listen(port, ()=> {
        console.log(`Server is running at Port : ${port}`)
    })
})
.catch((err)=> {
    console.log("MongoDB db connection failed", err)
});

// (async ()=> {
//     try {
//         await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
//         app.on("error", (error)=> {
//             console.log(error)
//             throw error
//         })
//         app.listen(port, ()=> {
//             console.log(`server running on Port ${port}`)
//         })
//     }
//     catch(err) {
//         console.log(err)
//         throw err
//     }
// })()