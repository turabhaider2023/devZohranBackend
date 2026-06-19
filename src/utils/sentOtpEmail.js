import nodemailer from "nodemailer"

export const sendOtpEmail = async(email,otp)=>{
    try {
        const transporter = nodemailer.createTransport({
            service:"gmail",
            auth:{
                user:"turabw@gmail.com",
                pass:"ogbh dxuq odrg eduz"
            }
    })
    
       await transporter.sendMail(
            {
                from:"turabw@gmail.com",
                to:email,
                subject:"login otp verification",
                text:`your otp is ${otp}`
            }
        )

        return true
    } catch (error) {
        console.log("error in sending email",error.message)
       return false 
    }
}