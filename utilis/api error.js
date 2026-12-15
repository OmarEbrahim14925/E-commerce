class apiError extends Error{
constructor(message,statuscode,status){
super(message)
this.statuscode=statuscode
this.Status=`${statuscode}` .startsWith(4) ? 'fail':'error'

}
}
module.exports=apiError