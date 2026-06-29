/* const express = require("express");
const cors = require("cors");
const User = require("./models/User");
const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.send("Backend is running successfully");
});
app.get("/test", (req, res) => {
    res.send("Test route working");
});
app.post("/add-user", async (req,res) => {
    try{
        const user = new User(req.body);
        await user.save();
        res.send("User added successfully");
    } catch (error) {
        res.status(500).send(error.message);
    }
});
app.get("/users",async (req,res) => {
    try{
        const users = await User.find();
        res.json(users);
    } catch (error) {
        res.status(500).send(error.message);
    }
});
app.put("/update-user/:id", async(req,res) => {
    try{
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true}
        );
        res.json(user);
} catch (error) {
    res.status(500).send(error.massage);
}
});
app.delete("/delete-user/:id", async(req,res) => {
    try{
        const user = await User.findByIdAndDelete(req.params.id);
        res.send("User deleted successfully");
    } catch (error) {
        res.status(500).send(error.message);
    }
});
const mongoose = require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/myapp").then(() => {
    console.log("MongoDB Connected");
}).catch((err) => {
    console.log(err);
})
app.listen(5000, () => {
    console.log("Server running on port 5000");
}) */


require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose=require("mongoose");
const Employee = require("./models/Employee");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")
const app = express();
app.use(cors());
app.use(express.json());

//Test Route
app.get("/",(req,res) => {
    res.send("Backend is running successfully")
});

//Register User
app.post("/register", async(req,res) => {
    try {
        const { name, email, password } = req.body;
        // Check existing user 
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }
        // Encrypt password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user
        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });
        await newUser.save();
        res.json({
            message: "Registration Successfull"
        });
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// Login User
app.post("/login", async(req,res) => {
    try {
        const { email,password } = req.body;
        // Check user 
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }
            // Compare password
            const isMatch = await bcrypt.compare(password,user.password);
            if (!isMatch) {
                return res.status(400).json({
                    message: "Invalid Password"
                });
            }
            //Create JWT Token 
            const token = jwt.sign(
                { id: user._id },
                process.env.JWT_SECRET,
                { expiresIn: "1d"}
            );
            res.json({
                message: "Login Successfull", token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user._email
                }
            });
        } catch (err) {
            res.status(500).json({
                message: err.message
            });
        }
    
});
// Add Employee
app.post("/add-employee",async(req,res) => {
    try{
        const employee = new Employee(req.body);
        await employee.save();
        res.send("Employee added successfully");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

//Get All Employees
app.get("/employees",async(req,res) => {
    try{
        const employees = await Employee.find();
        res.json(employees);
    } catch(error) {
        res.status(500).send(error.message);
    }
});

//Get Single Employee By ID
app.get("/employee/:id",async(req,res) => {
    try{
        const employee = await Employee.findById(req.params.id);
        res.json(employee);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

//Update Employee
app.put("/update-employee/:id", async(req,res) => {
    try{
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true}
        );
        res.json(employee);
    } catch(error) {
        res.status(500).send(error.message);
    }
});

//Delete Employee
app.delete("/delete-employee/:id", async(req,res) => {
    try{
        await Employee.findByIdAndDelete(req.params.id);
        res.send("Employee deleted successfully");
    } catch(error) {
        res.status(500).send(error.message)
    }
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("MongoDB Connected");
}).catch((err) => {
    console.log(err);
})
app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
});