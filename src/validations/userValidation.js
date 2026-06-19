import {optional, z} from "zod";

export const signupSchema = z.object({
    firstName:z
    .string()
    .min(3,"first name must be of atleast 3 character")
    .max(50,"first name should not exceed 50 characters"),

    lastName:z
    .string()
    .min(3)
    .max(50)
    .optional(),

    email:z
    .string()
    .email("bhayya shi se dal lo email"),

    password:z
    .string()
    .min(6,"password should have atleast 6 characters"),

    gender:z
    .enum(["male","female"])
    .optional(),

    age:z
    .number()
    .min(18,"age must be more than or equal to 18")
    .optional()


})

export const loginSchema = z.object({
    email:z
          .string()
          .email(),

    password:z
        .string()
        .min(6,"password must be more than 6 characters")

})

export const changePasswordSchema = z.object({
    oldPassword:z
                .string()
                .min(6,"atleast 6 characters are required for password"),

    newPassword:z
                .string()
                .min(6,"atleast 6 characters are required for password")
})