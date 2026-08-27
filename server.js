const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const db = require("./db");

const app = express();

// =========================
// Middleware
// =========================
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});


// =========================
// VOLUNTEER SIGNUP
// =========================
app.post("/signup", (req, res) => {

    const { name, email, password, phone } = req.body;

    const sql =
        "INSERT INTO volunteers(name,email,password,phone) VALUES(?,?,?,?)";

    db.query(sql, [name, email, password, phone], (err, result) => {

        if (err) {
            console.log(err);
            return res.json({
                success: false,
                message: "Signup Failed"
            });
        }

        res.json({
            success: true,
            message: "Volunteer Registered Successfully!"
        });

    });

});


// =========================
// VOLUNTEER LOGIN
// =========================
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql =
        "SELECT * FROM volunteers WHERE email=? AND password=?";

    db.query(sql, [email, password], (err, result) => {

        if (err) {
            console.log(err);

            return res.json({
                success: false,
                message: "Database Error"
            });
        }

        if (result.length > 0) {

            res.json({
                success: true,
                message: "Login Successful",
                volunteer: result[0]
            });

        } else {

            res.json({
                success: false,
                message: "Invalid Email or Password"
            });

        }

    });

});


// =========================
// ADD REQUEST
// =========================
app.post("/request", (req, res) => {

    const { user_name, service, location } = req.body;

    const sql =
        "INSERT INTO requests(user_name,service,location) VALUES(?,?,?)";

    db.query(sql, [user_name, service, location], (err, result) => {

        if (err) {
            console.log(err);

            return res.json({
                success: false,
                message: "Request Failed"
            });
        }

        res.json({
            success: true,
            message: "Request Sent Successfully",
            requestId: result.insertId
        });

    });

});


// =========================
// GET ALL REQUESTS
// =========================
app.get("/requests", (req, res) => {

    db.query(
        "SELECT * FROM requests ORDER BY id DESC",
        (err, result) => {

            if (err) {
                console.log(err);

                return res.json({
                    success: false
                });
            }

            res.json(result);

        }
    );

});


// =========================
// ACCEPT REQUEST
// =========================
app.put("/accept/:id", (req, res) => {

    const id = req.params.id;
    const { volunteer } = req.body;

    const sql = `
        UPDATE requests
        SET status='Accepted',
            accepted_by=?
        WHERE id=?
    `;

    db.query(sql, [volunteer, id], (err, result) => {

        if (err) {
            console.log(err);

            return res.json({
                success: false
            });
        }

        res.json({
            success: true,
            message: "Request Accepted"
        });

    });

});


// =========================
// COMPLETE REQUEST
// =========================
app.put("/complete/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "UPDATE requests SET status='Completed' WHERE id=?",
        [id],
        (err, result) => {

            if (err) {
                console.log(err);

                return res.json({
                    success: false
                });
            }

            res.json({
                success: true,
                message: "Request Completed"
            });

        }
    );

});


// =========================
// GET ALL VOLUNTEERS
// =========================
app.get("/volunteers", (req, res) => {

    db.query(
        "SELECT id,name,email,phone FROM volunteers",
        (err, result) => {

            if (err) {
                console.log(err);

                return res.json({
                    success: false
                });
            }

            res.json(result);

        }
    );

});


// =========================
// TEST ROUTE
// =========================
app.get("/test", (req, res) => {
    res.send("Traksha Server Working");
});


// =========================
// START SERVER
// =========================
const PORT = 3000;

app.listen(PORT, () => {
    console.log("🚀 Server running on http://localhost:3000");
});