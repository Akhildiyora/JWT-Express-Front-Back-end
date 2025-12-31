// require("dotenv").config();
const cors = require("cors");
const express = require('express');
const app = express();
const userModel = require("./models/user");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const cookieParser = require('cookie-parser');
const path = require('path');

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.get("/", (req, res) => {
    res.send('working');
})

app.post("/create", async (req, res) => {
    let { username, email, password, age } = req.body;
    let user = await userModel.findOne({ email });
    if (!user) {
        bcrypt.genSalt(10, (err, salt) => {
            bcrypt.hash(password, salt, async (err, hash) => {
                let createdUser = await userModel.create({
                    username,
                    email,
                    password: hash,
                    age
                });

                let token = jwt.sign({ email }, "shhhhhh");
                console.log(createdUser)
                res.cookie("token", token);
                res.status(201).json({
                    success: true,
                    message: "User created successfully",
                });
            })
        })
    } else {
        res.json({message: "already registered"})
    }
})

app.get("/login", function (req, res) {
    res.send('login working');
})

app.post("/login", async function (req, res) {
    let user = await userModel.findOne({ email: req.body.email });
    if (!user) return res.send("Somthing is Missing");

    bcrypt.compare(req.body.password, user.password, function (err, result) {
        if (result) {
            let token = jwt.sign({ email: user.email }, "shhhhhh");
            res.cookie("token", token);
            return res.status(200).json({
                success: true,
                message: "Login successful",
                user: {
                    email: user.email,
                    username: user.username,
                },
            });
        }
        else res.send("you can't login");

        console.log(result);

    })
})

app.get("/logout", function (req, res) {
    res.cookie("token", "");
    res.json({ status: "logout done" })
})

app.listen(3000);