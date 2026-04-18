require("dotenv").config();
const express    = require("express");
const bodyparser = require("body-parser");
const upload     = require("express-fileupload");
const session    = require("express-session");
const path       = require("path");

const userRoute    = require("./routes/user_routes");
const adminRoute   = require("./routes/admin_routes");
const authRoute    = require("./routes/auth_routes");
const paymentRoute = require("./routes/payment_routes");

const app = express();

// ── View Engine ──────────────────────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ── Middlewares ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(bodyparser.urlencoded({ extended: true }));
app.use(upload());
app.use(express.static(path.join(__dirname, "public")));
app.use(session({
    secret: process.env.SESSION_SECRET || "projectrabbit_secret_2025",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

// Global session vars in all EJS views
app.use((req, res, next) => {
    res.locals.user      = req.session.user || null;
    res.locals.adminUser = req.session.adminUser || null;
    next();
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/",        authRoute);
app.use("/",        userRoute);
app.use("/payment", paymentRoute);
app.use("/admin",   adminRoute);

// ── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).send("<h2>404 - Page not found</h2><a href='/'>Go Home</a>");
});

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Something went wrong.");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Project Rabbit running at http://localhost:${PORT}`);
});
