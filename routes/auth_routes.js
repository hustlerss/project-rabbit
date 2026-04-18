const express  = require("express");
const exe      = require("./../connection");
const router   = express.Router();
const bcrypt   = require("bcryptjs");

// ── USER SIGNUP ───────────────────────────────────────────────────────────────
router.get("/signup", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("user/signup.ejs", { error: null, success: null });
});

router.post("/signup", async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.render("user/signup.ejs", { error: "All fields are required", success: null });
        }

        const existing = await exe("SELECT id FROM users WHERE email = ?", [email]);
        if (existing.length > 0) {
            return res.render("user/signup.ejs", { error: "Email already registered. Please login.", success: null });
        }

        const hashed = await bcrypt.hash(password, 10);
        await exe(
            "INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)",
            [name, email, phone || "", hashed]
        );

        res.render("user/signup.ejs", { error: null, success: "Account created! Please login." });
    } catch (err) {
        console.error("Signup error:", err);
        res.render("user/signup.ejs", { error: "Server error. Try again.", success: null });
    }
});

// ── USER LOGIN ────────────────────────────────────────────────────────────────
router.get("/login", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("user/login.ejs", { error: null });
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const users = await exe("SELECT * FROM users WHERE email = ?", [email]);

        if (users.length === 0) {
            return res.render("user/login.ejs", { error: "Invalid email or password" });
        }

        const user = users[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.render("user/login.ejs", { error: "Invalid email or password" });
        }

        req.session.user = { id: user.id, name: user.name, email: user.email };
        res.redirect("/");
    } catch (err) {
        console.error("Login error:", err);
        res.render("user/login.ejs", { error: "Server error. Try again." });
    }
});

// ── USER LOGOUT ───────────────────────────────────────────────────────────────
router.get("/logout", (req, res) => {
    req.session.destroy(() => res.redirect("/login"));
});

// ── ADMIN LOGIN ───────────────────────────────────────────────────────────────
router.get("/admin/login", (req, res) => {
    if (req.session.adminUser) return res.redirect("/admin");
    res.render("admin/login.ejs", { error: null });
});

router.post("/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const admins = await exe("SELECT * FROM admins WHERE username = ?", [username]);

        if (admins.length === 0) {
            return res.render("admin/login.ejs", { error: "Invalid credentials" });
        }

        const admin = admins[0];
        const match = await bcrypt.compare(password, admin.password);

        if (!match) {
            return res.render("admin/login.ejs", { error: "Invalid credentials" });
        }

        req.session.adminUser = { id: admin.id, username: admin.username };
        res.redirect("/admin");
    } catch (err) {
        console.error("Admin login error:", err);
        res.render("admin/login.ejs", { error: "Server error. Try again." });
    }
});

// ── ADMIN LOGOUT ──────────────────────────────────────────────────────────────
router.get("/admin/logout", (req, res) => {
    req.session.adminUser = null;
    res.redirect("/admin/login");
});

module.exports = router;
