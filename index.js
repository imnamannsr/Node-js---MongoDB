const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 8000;

// Connection
mongoose
    .connect("mongodb://127.0.0.1:27017/MyFirstMongoDB")
    .then(() => console.log("Mongoose Connected"))
    .catch((err) => console.log("Mongo Error:", err));

// Schema
const userSchema = new mongoose.Schema(
    {
        first_name: {
            type: String,
            required: true,
        },
        last_name: {
            type: String,
            required: false,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        jobTitle: {
            type: String,
        },
        gender: {
            type: String,
        },
    },
    { timestamps: true }
);

const User = mongoose.model("user", userSchema);

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Routes

// GET /api/users - Returns all users as JSON
app.get("/api/users", async (req, res) => {
    const allDbUsers = await User.find({});
    return res.json(allDbUsers);
});

// GET /users - Returns all users as HTML
app.get("/users", async (req, res) => {
    const allDbUsers = await User.find({});
    const html = `
    <ul>
        ${allDbUsers.map((user) => `<li>${user.first_name} - ${user.email}</li>`).join("")}
    </ul>
    `;
    return res.send(html);
});

// GET /users/:id - Single user as HTML (uses MongoDB _id)
app.get("/users/:id", async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).send("<h1>User not found</h1>");

        const html = `
        <ul>
            <li>${user.first_name}</li>
        </ul>
        `;
        return res.send(html);
    } catch (err) {
        return res.status(400).send("<h1>Invalid User ID</h1>");
    }
});

// GET, PATCH, DELETE /api/users/:id
app
    .route("/api/users/:id")
    .get(async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            if (!user) return res.status(404).json({ error: "User not found" });
            return res.json(user);
        } catch (err) {
            return res.status(400).json({ error: "Invalid User ID" });
        }
    })
    .patch(async (req, res) => {
        try {
            const updatedUser = await User.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true }
            );
            if (!updatedUser) return res.status(404).json({ error: "User not found" });
            return res.json({ status: "Success", user: updatedUser });
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }
    })
    .delete(async (req, res) => {
        try {
            const deletedUser = await User.findByIdAndDelete(req.params.id);
            if (!deletedUser) return res.status(404).json({ error: "User not found" });
            return res.json({ status: "User Deleted" });
        } catch (err) {
            return res.status(400).json({ error: "Invalid User ID" });
        }
    });

// POST /api/users - Create new user in MongoDB
app.post("/api/users", async (req, res) => {
    const body = req.body;
    if (!body || !body.first_name || !body.last_name || !body.email || !body.gender || !body.jobTitle) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    try {
        const result = await User.create({
            first_name: body.first_name,
            last_name: body.last_name,
            email: body.email,
            gender: body.gender,
            jobTitle: body.jobTitle,
        });
        return res.status(201).json({ message: "User Registered!", id: result._id });
    } catch (err) {
        return res.status(400).json({ message: "Error creating user", error: err.message });
    }
});

app.listen(PORT, () => console.log(`Mongo Server Started at Port ${PORT}`));