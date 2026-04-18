require("dotenv").config();
const express  = require("express");
const exe      = require("./../connection");
const router   = express.Router();
const Razorpay = require("razorpay");
const crypto   = require("crypto");

const razorpay = new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID     || "YOUR_KEY_ID",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "YOUR_KEY_SECRET"
});

// ── AUTH MIDDLEWARE ───────────────────────────────────────────────────────────
function requireLogin(req, res, next) {
    if (!req.session.user) return res.redirect("/login?redirect=" + req.originalUrl);
    next();
}

// ── INITIATE PAYMENT ─────────────────────────────────────────────────────────
// POST /payment/create-order
router.post("/create-order", requireLogin, async (req, res) => {
    try {
        const { project_id, project_type, amount } = req.body;
        // amount in paise (rupees * 100)
        const amountPaise = Math.round(parseFloat(amount) * 100);

        const order = await razorpay.orders.create({
            amount:   amountPaise,
            currency: "INR",
            receipt:  `rcpt_${Date.now()}`,
            notes: {
                project_id,
                project_type,
                user_id: req.session.user.id
            }
        });

        res.json({
            success:    true,
            order_id:   order.id,
            amount:     amountPaise,
            currency:   "INR",
            key_id:     process.env.RAZORPAY_KEY_ID || "YOUR_KEY_ID",
            user_name:  req.session.user.name,
            user_email: req.session.user.email
        });
    } catch (err) {
        console.error("Create order error:", err);
        res.json({ success: false, message: "Payment initiation failed" });
    }
});

// ── VERIFY & SAVE ORDER ───────────────────────────────────────────────────────
// POST /payment/verify
router.post("/verify", requireLogin, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature,
                project_id, project_type, amount } = req.body;

        // Signature verification
        const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "YOUR_KEY_SECRET");
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generated = hmac.digest("hex");

        if (generated !== razorpay_signature) {
            return res.json({ success: false, message: "Payment verification failed. Signature mismatch." });
        }

        // Save order to DB
        await exe(
            `INSERT INTO orders 
             (user_id, project_id, project_type, amount, razorpay_order_id, razorpay_payment_id, status)
             VALUES (?, ?, ?, ?, ?, ?, 'paid')`,
            [req.session.user.id, project_id, project_type, amount,
             razorpay_order_id, razorpay_payment_id]
        );

        res.json({ success: true, message: "Payment successful! You can now download your project." });
    } catch (err) {
        console.error("Verify error:", err);
        res.json({ success: false, message: "Server error during verification" });
    }
});

// ── CHECK IF USER PURCHASED ───────────────────────────────────────────────────
// GET /payment/check?project_id=X&project_type=Y
router.get("/check", requireLogin, async (req, res) => {
    try {
        const { project_id, project_type } = req.query;
        const rows = await exe(
            "SELECT id FROM orders WHERE user_id=? AND project_id=? AND project_type=? AND status='paid'",
            [req.session.user.id, project_id, project_type]
        );
        res.json({ purchased: rows.length > 0 });
    } catch (err) {
        res.json({ purchased: false });
    }
});

// ── DOWNLOAD AFTER PAYMENT ────────────────────────────────────────────────────
// GET /payment/download/:project_type/:project_id
router.get("/download/:project_type/:project_id", requireLogin, async (req, res) => {
    try {
        const { project_type, project_id } = req.params;
        const userId = req.session.user.id;

        // Verify purchase
        const orders = await exe(
            "SELECT id FROM orders WHERE user_id=? AND project_id=? AND project_type=? AND status='paid'",
            [userId, project_id, project_type]
        );

        if (orders.length === 0) {
            return res.status(403).send("You have not purchased this project. <a href='/'>Go Back</a>");
        }

        // Get zip file path based on project type
        const tableMap = {
            ready:          "ready_projects",
            mini:           "mini_projects",
            bundle:         "bundle_projects",
            ecommerce:      "ecommerce_projects",
            webdev:         "web_development_projects",
            fullstack:      "fullstack_projects",
            mobile:         "mobile_projects",
            ai:             "ai_projects",
            ds:             "ds_projects",
            gaming:         "gaming_projects",
            cyber:          "cyber_projects",
            blockchain:     "blockchain_projects",
            cloud:          "cloud_projects",
            elearning:      "elearning_projects"
        };

        const table = tableMap[project_type];
        if (!table) return res.status(400).send("Invalid project type.");

        const rows = await exe(
            `SELECT ProjectZIPFile, ProjectTitle FROM ${table} WHERE ProjectID = ?`, [project_id]
        );

        if (!rows.length || !rows[0].ProjectZIPFile) {
            return res.status(404).send("Project file not found.");
        }

        const filePath = require("path").join(__dirname, "../public/uploads", rows[0].ProjectZIPFile);
        res.download(filePath, rows[0].ProjectTitle + ".zip");

    } catch (err) {
        console.error("Download error:", err);
        res.status(500).send("Server error during download.");
    }
});

// ── USER ORDER HISTORY ────────────────────────────────────────────────────────
router.get("/my-orders", requireLogin, async (req, res) => {
    try {
        const orders = await exe(
            "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
            [req.session.user.id]
        );
        res.render("user/my-orders.ejs", { orders, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading orders");
    }
});

module.exports = router;
