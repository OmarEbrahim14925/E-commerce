
const mongoose=require('mongoose')

const url=process.env.MONGO_URL
const main=async()=>{
    await mongoose.connect(url)
    console.log("connect successfully")
}
main()
module.exports=main