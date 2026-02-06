import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import { Router } from "express";
import { db } from "../utils/db.js";
import "dotenv/config";

const authRouter = Router();

// 🐨 Todo: Exercise #1
// ให้สร้าง API เพื่อเอาไว้ Register ตัว User แล้วเก็บข้อมูลไว้ใน Database ตามตารางที่ออกแบบไว้
authRouter.post("/register", async (req, res) => {
    const user = {
        username: req.body.username,
        password: req.body.password,
        firstName: req.body.firstName,
        lastName: req.body.lastName
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(user.password, salt)

    const collection = db.collection("users");
    await collection.insert(user)

    return res.json({
        message: "User has been created successfully"
    })
})

// 🐨 Todo: Exercise #3
// ให้สร้าง API เพื่อเอาไว้ Login ตัว User ตามตารางที่ออกแบบไว้
authRouter.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const collection = db.collection("users");
    const user = await collection.findOne({ username });

    if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
        {id: user._id.toString(), firstName: user.firstName.toString(), lastName: user.lastName.toString()},
        process.env.SECRET_KEY,
        {expiresIn: "90000"}
    )

    return res.json({ token });
})

export default authRouter;
