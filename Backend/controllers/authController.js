import Mechanic from "../models/Mechanic_model.js";
import User from "../models/usermodel.js";
import Vehicle from "../models/Vehicle_model.js";
import jwt from "jsonwebtoken";
import { signAccessToken, signRefreshToken, verifyAccesToken, verifyRefreshToken } from "../utils/Jwt.js";


// ================= REGISTER ====================
const register = async (req, res) => {
    const { username, email, password, mobile, vehicle_number, address, latitude, longitude, type } = req.body;

    try {
        if (type !== "mechanic") {
            const vehicle_ = await Vehicle.findOne({ vehicle_number });

            console.log("Vehicle found:", vehicle_);

            if (!vehicle_) {
                return res.status(400).json({ message: "Vehicle not found" });
            }

            const newUser = new User({ username, email, password, mobile, vehicle_number });
            const savedUser = await newUser.save();

            return res.status(201).json({
                message: "User registered successfully",
                user: savedUser
            });
        }

        // Register Mechanic
        const newMechanic = new Mechanic({
            username, email, password, mobile, address, latitude, longitude
        });

        const savedMechanic = await newMechanic.save();

        return res.status(201).json({
            message: "Mechanic registered successfully",
            mechanic: savedMechanic
        });

    } catch (err) {
        console.error("Register Error:", err);
        return res.status(500).json({ error: "Server Error", details: err.message });
    }
};


// ================= LOGIN ====================
function isEmail(input) {
    return /\S+@\S+\.\S+/.test(input);
}

function isPhone(input) {
    return /^\d{10}$/.test(input);
}

const login = async (req, res) => {
    const { username, password } = req.body;

    let user;

    if (isEmail(username)) {
        user = await User.findOne({ email: username }) || await Mechanic.findOne({ email: username });
    }
    else if (isPhone(username)) {
        user = await User.findOne({ mobile: username }) || await Mechanic.findOne({ mobile: username });
    }
    else {
        return res.status(400).json({ error: "Invalid user" });
    }

    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.password !== password) {
        return res.status(401).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ type: "user", email: user.email }, process.env.ACCESS_TOKEN_SECRET);

    return res.status(200).json({
        message: "Login successful",
        user,
        token
    });
};


// ================= GET USER ====================
const getUser = async (req, res) => {
    const userDetails = req.user;
    const user = await User.findOne({ email: userDetails.email });

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json(user);
};


// ================= REGISTER CHECK ====================
const registerCheck = async (req, res) => {
    const { username, vehicle_number, type } = req.body;

    try {
        if (type !== "mechanic") {
            const vehicle_ = await Vehicle.findOne({ vehicle_number });

            console.log("Vehicle for validation:", vehicle_);

            if (!vehicle_) {
                return res.json({ success: false, error: "Invalid Vehicle Number" });
            }

            if (vehicle_.owner_name !== username) {
                return res.json({ success: false, error: "Owner name does not match" });
            }

            return res.json({ success: true, message: "Validation successful" });
        }

        return res.json({ success: true, message: "Validation successful" });

    } catch (err) {
        console.error("RegisterCheck Error:", err);
        return res.status(500).json({ success: false, error: "Server error" });
    }
};


export default { register, login, getUser, registerCheck };
