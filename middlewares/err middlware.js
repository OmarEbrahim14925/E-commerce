const globalError=(err,req,res,next)=>{
  if(process.env.NODE_ENV=="development"){
    sendErrorFordev(err,res)
  }
  else{
    sendErrorForprod(err,res)
  }
}

const sendErrorFordev=(err,res)=>{
  res.status(err.statuscode||500)
  .json({
Status:err.Status||"error",
error:err,
message:err.message,
stack:err.stack
  }
  )
}

const sendErrorForprod=(err,res)=>{
  res.status(err.statuscode||500)
  .json({
Status:err.Status||"error",
message:err.message,
  }
  )
}

module.exports=globalError