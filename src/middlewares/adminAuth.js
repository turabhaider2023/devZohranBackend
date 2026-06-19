export const adminAuth = (req,res,next)=>{
    try {
        if(req.user.role!=="admin"){
            return res.status(403).json({
                message:"access denied"
            })
        }

        next()
    } catch (error) {
        res.status(500).json({
            message:"error in admin authorization",
            error:error.message
        })
    }
}