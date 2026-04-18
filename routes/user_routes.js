var express = require("express");
var exe = require("./../connection");
var router = express.Router();
router.use("/uploads", express.static("public/uploads"));
router.use(express.urlencoded({ extended: true })); // Add this if not present






// Route for home page (index.ejs)
router.get("/", async function (req, res) {
    try {
        // Same query as your categories route
        var sql = `SELECT * FROM categories`;
        var categories = await exe(sql);
        
        res.render("user/index.ejs", { 
            categories, // This makes categories available in index.ejs
            // Add other variables you need...
        });
    } catch (err) {
        console.error("Error fetching categories:", err);
        res.render("user/index.ejs", { categories: [] });
    }
});

router.get("/about", async function (req, res) {
    res.render("user/about.ejs");
});

router.get("/contact", async function (req, res) {
    res.render("user/contact.ejs");
});

router.get("/cart", async function (req, res) {
    res.render("user/cart.ejs");
});

router.get("/checkout", async function (req, res) {
    res.render("user/checkout.ejs");
});

router.get("/project_details", async function (req, res) {
    res.render("user/project_details.ejs");
});

router.get("/blogs", async function (req, res) {
    res.render("user/blogs.ejs");
});

router.get("/blog-details", async function (req, res) {
    res.render("user/blog-details.ejs");
});

router.get("/ready-project-details", async function (req, res) {
    var sql = `SELECT * FROM ready_projects`;
    var ready_projects = await exe(sql);
    var obj = {
        "ready_projects" : ready_projects
    }
    res.render("user/ready-project-details.ejs",obj);
});

router.get("/single-project-details/:id", async function (req, res) {
    var sql = `SELECT * FROM ready_projects WHERE ProjectID = '${req.params.id}'`;
    var single_ready_projects = await exe(sql);
    var obj = {
        "single_ready_projects" : single_ready_projects[0]
    }
    res.render("user/single-project-details.ejs",obj);
});




router.get("/mini-project-details", async function (req, res) {
    var sql = `SELECT * FROM mini_projects`;
    var mini_projects = await exe(sql);
    var obj = {
        "mini_projects": mini_projects
    };
    res.render("user/mini-project-details.ejs", obj);
});

router.get("/mini-singlepage-project-details/:id", async function (req, res) {
    var sql = `SELECT * FROM mini_projects WHERE ProjectID = '${req.params.id}'`;
    var single_mini_project = await exe(sql);
    var obj = {
        "single_mini_project": single_mini_project[0]  // Only the first object
    };
    res.render("user/mini-singlepage-project-details.ejs", obj);
});


router.get("/bundle-project-details", async function (req, res) {
    var sql = `SELECT * FROM bundle_projects`;
    var bundle_projects = await exe(sql);
    var obj = {
        "bundle_projects": bundle_projects
    };
    res.render("user/bundle-project-details.ejs", obj);
});

router.get("/bundle-singlepage-project-details/:id", async function (req, res) {
    var sql = `SELECT * FROM bundle_projects WHERE ProjectID = '${req.params.id}'`;
    var single_bundle_project = await exe(sql);
    var obj = {
        "single_bundle_project": single_bundle_project[0]  // Only the first object
    };
    res.render("user/bundle-singlepage-project-details.ejs", obj);
});


router.get("/customized-project-details", async function (req, res) {
    res.render("user/customized-project-details.ejs");
});

router.get("/customized-singlepage-project-details", async function (req, res) {
    res.render("user/customized-singlepage-project-details.ejs");
});

router.get("/languages", async function (req, res) {
    res.render("user/languages.ejs");
});

// Handle Form Submission
router.post("/submit_project", async function (req, res) {
    try {
        var d = req.body;
        var sql = `INSERT INTO customized_projects (name, email, phone, technology, description) 
                   VALUES ('${d.name}', '${d.email}', '${d.phone}', '${d.technology}', '${d.description}')`;

        await exe(sql);
        res.redirect("/customized-project-details"); // Redirect after submission
    } catch (err) {
        console.error("Error inserting data:", err);
        res.status(500).send("Database error");
    }
});


router.post("/submit-comment", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Validate required fields
        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                message: "All fields are required" 
            });
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: "Please enter a valid email address" 
            });
        }

        // Insert data using parameterized query to prevent SQL injection
        const sql = `INSERT INTO comments (name, email, message) VALUES (?, ?, ?)`;
        await exe(sql, [name, email, message]);

        // Success response
        res.json({ 
            success: true, 
            message: "Thank you for contacting us! Our representative will contact you soon." 
        });
        
    } catch (err) {
        console.error("Error inserting comment:", err);
        res.status(500).json({ 
            success: false, 
            message: "An error occurred while processing your request" 
        });
    }
});

router.get('/roadmaps', async (req, res) => {
    try {
        const query = 'SELECT title, short_description, image, category, duration FROM roadmaps';
        const results = await exe(query); // ✅ Correct usage
        res.render('user/roadmaps', { roadmaps: results });  

    } catch (err) {
        console.error('Error fetching roadmaps:', err);
        res.status(500).send('Database error');
    }
});


router.get("/roadmaps-indetail", async function (req, res) {
    res.render("user/roadmaps-indetail.ejs");
});

module.exports = router;


// E-Learning Projects User Routes

router.get("/elearning-projects", async function (req, res) {
    var sql = `SELECT * FROM elearning_projects`;
    var elearning_projects = await exe(sql);
    var obj = {
        "elearning_projects" : elearning_projects
    }
    res.render("user/elearning-projects.ejs", obj);
});

router.get("/single-elearning-project/:id", async function (req, res) {
    var sql = `SELECT * FROM elearning_projects WHERE ProjectID = '${req.params.id}'`;
    var single_elearning_project = await exe(sql);
    var obj = {
        "single_elearning_project" : single_elearning_project[0]
    }
    res.render("user/single-elearning-project.ejs", obj);
});

// Cloud & DevOps Projects User Routes

router.get("/cloud-projects", async function (req, res) {
    var sql = `SELECT * FROM cloud_projects`;
    var cloud_projects = await exe(sql);
    var obj = {
        "cloud_projects" : cloud_projects
    }
    res.render("user/cloud-projects.ejs", obj);
});

router.get("/single-cloud-project/:id", async function (req, res) {
    var sql = `SELECT * FROM cloud_projects WHERE ProjectID = '${req.params.id}'`;
    var single_cloud_project = await exe(sql);
    var obj = {
        "single_cloud_project" : single_cloud_project[0]
    }
    res.render("user/single-cloud-project.ejs", obj);
});


// ── PAYMENT BUTTON HELPER (used in EJS views) ─────────────────────────────
// POST /initiate-payment  — called from Buy button forms on project pages
router.get("/my-orders", (req, res) => {
    if (!req.session.user) return res.redirect("/login");
    res.redirect("/payment/my-orders");
});
