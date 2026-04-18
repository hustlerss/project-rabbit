// This is the new header for admin_routes.js - will be prepended
const express   = require("express");
const exe       = require("./../connection");
const router    = express.Router();
const adminAuth = require("./../middleware/adminAuth");
const prefix    = "project-rabbit-";
const path      = require("path");
const fs        = require("fs");
const bcrypt    = require("bcryptjs");

// Protect ALL admin routes
router.use(adminAuth);

// ── ADMIN DASHBOARD WITH STATS ────────────────────────────────────────────────
router.get("/", async function(req, res) {
    try {
        const [
            [{ total_users }],
            [{ total_orders }],
            [{ total_revenue }],
            [{ total_ready }],
            [{ total_mini }],
            [{ total_bundle }],
            recentOrders
        ] = await Promise.all([
            exe("SELECT COUNT(*) as total_users FROM users"),
            exe("SELECT COUNT(*) as total_orders FROM orders WHERE status='paid'"),
            exe("SELECT IFNULL(SUM(amount),0) as total_revenue FROM orders WHERE status='paid'"),
            exe("SELECT COUNT(*) as total_ready FROM ready_projects"),
            exe("SELECT COUNT(*) as total_mini FROM mini_projects"),
            exe("SELECT COUNT(*) as total_bundle FROM bundle_projects"),
            exe(`SELECT o.*, u.name as user_name, u.email as user_email 
                 FROM orders o JOIN users u ON o.user_id = u.id 
                 ORDER BY o.created_at DESC LIMIT 10`)
        ]);

        res.render("admin/index.ejs", {
            stats: { total_users, total_orders, total_revenue, total_ready, total_mini, total_bundle },
            recentOrders
        });
    } catch (err) {
        console.error("Dashboard error:", err);
        res.render("admin/index.ejs", { stats: {}, recentOrders: [] });
    }
});

// ── ADMIN USER MANAGEMENT ─────────────────────────────────────────────────────
router.get("/users", async (req, res) => {
    const users = await exe("SELECT id, name, email, phone, created_at FROM users ORDER BY created_at DESC");
    res.render("admin/users.ejs", { users });
});

router.get("/delete-user/:id", async (req, res) => {
    await exe("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.redirect("/admin/users");
});

// ── ADMIN ORDER MANAGEMENT ────────────────────────────────────────────────────
router.get("/orders", async (req, res) => {
    const orders = await exe(
        `SELECT o.*, u.name as user_name, u.email as user_email 
         FROM orders o JOIN users u ON o.user_id = u.id 
         ORDER BY o.created_at DESC`
    );
    res.render("admin/orders.ejs", { orders });
});

// ── ADMIN CHANGE PASSWORD ─────────────────────────────────────────────────────
router.get("/change-password", (req, res) => {
    res.render("admin/change-password.ejs", { error: null, success: null });
});

router.post("/change-password", async (req, res) => {
    const { old_password, new_password } = req.body;
    const admins = await exe("SELECT * FROM admins WHERE id = ?", [req.session.adminUser.id]);
    const match  = await bcrypt.compare(old_password, admins[0].password);
    if (!match) return res.render("admin/change-password.ejs", { error: "Wrong current password", success: null });
    const hashed = await bcrypt.hash(new_password, 10);
    await exe("UPDATE admins SET password = ? WHERE id = ?", [hashed, req.session.adminUser.id]);
    res.render("admin/change-password.ejs", { error: null, success: "Password changed successfully" });
});


var express = require("express");
var exe = require("./../connection");
var router = express.Router();
const prefix = "project-rabbit-";
router.use("/uploads", express.static("public/uploads"));
const path = require('path');
const fs = require('fs');


router.get("/",async function(req,res){
    res.render("admin/index.ejs");
});

router.get("/add-ready-projects",async function(req,res){
    res.render("admin/add-ready-projects.ejs");
});

router.post("/save-ready-projects",async function(req,res){
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        
        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);


        var d = req.body;

        var sql = `INSERT INTO ready_projects (ProjectTitle	,ProjectCategory,ProjectDescription	,ProjectImage,ProjectZIPFile,Price,Rating) VALUES ('${d.title}','${d.category}','${d.description}','${image}','${zipFile}','${d.price}','${d.rating}')`;

        var data = await exe(sql);

    }
    res.redirect("/admin/add-ready-projects");
});

// Route to list all projects
router.get("/ready-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM ready_projects";
        const projects = await exe(sql);
        res.render("admin/ready-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to display the edit form
router.get("/edit-ready-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM ready_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-ready-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to update a project
router.post("/edit-ready-project/:id", async function (req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage; // Default to old image

    if (req.files && req.files.ProjectImage) {
        image = req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/" + image);
    }

    var sql = `UPDATE ready_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                Price = '${d.Price}', 
                ProjectImage = '${image}' 
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);

    res.redirect("/admin/ready-project-list");
});



// Route to delete a project

router.get("/delete-ready-project/:id",async function(req,res){
    var id = req.params.id;
    var data = await exe(`DELETE FROM ready_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/ready-project-list");
});

module.exports = router;

//MINI PROJECTS 

router.get("/add-mini-project",async function(req,res){
    res.render("admin/add-mini-project.ejs");
});

router.post("/save-mini-project",async function(req,res){
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);
        

        var d = req.body;

        var sql = `INSERT INTO mini_projects (ProjectTitle	,ProjectCategory,ProjectDescription	,ProjectImage,ProjectZIPFile,Price,Rating,Author) VALUES ('${d.title}','${d.category}','${d.description}','${image}','${zipFile}','${d.price}','${d.rating}','${d.author}')`;

        var data = await exe(sql);

    }
    res.redirect("/admin/add-mini-project");
});


// Route to list all mini projects
router.get("/mini-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM mini_projects";
        const projects = await exe(sql);
        res.render("admin/mini-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to display the edit form for a mini project
router.get("/edit-mini-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM mini_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-mini-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to update a mini project
router.post("/edit-mini-project/:id", async function (req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage; // Default to old image
    var zipFile = d.oldZipFile; // Default to old ZIP file

    // Handle image upload if a new file is provided
    if (req.files && req.files.ProjectImage) {
        image = "uploads/" + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/" + image);
    }

    // Handle ZIP file upload if a new file is provided
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = "uploads/" + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/" + zipFile);
    }

    var sql = `UPDATE mini_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                Price = '${d.Price}', 
                Rating = '${d.Rating}', 
                Author = '${d.Author}', 
                ProjectImage = '${image}', 
                ProjectZIPFile = '${zipFile}' 
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);

    res.redirect("/admin/mini-project-list");
});

// Route to delete a mini project
router.get("/delete-mini-project/:id", async function (req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM mini_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/mini-project-list");
});



// BUNDLE PROJECTS

router.get("/add-bundle-project", async function (req, res) {
    res.render("admin/add-bundle-project.ejs");
});

router.post("/save-bundle-project", async function (req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

       var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

var documentation = req.files?.documentation ? prefix + req.files.documentation.name : "";
if (documentation) req.files.documentation.mv("public/uploads/" + documentation);

var ppt = req.files?.ppt ? prefix + req.files.ppt.name : "";
if (ppt) req.files.ppt.mv("public/uploads/" + ppt);

var report = req.files?.report ? prefix + req.files.report.name : "";
if (report) req.files.report.mv("public/uploads/" + report);


        var d = req.body;

        var sql = `INSERT INTO bundle_projects 
                    (ProjectTitle, ProjectCategory, ProjectDescription, ProjectImage, ProjectZIPFile, Documentation, PPT, Report, Price, Rating, Author) 
                   VALUES 
                    ('${d.title}', '${d.category}', '${d.description}', '${image}', '${zipFile}', '${documentation}', '${ppt}', '${report}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-bundle-project");
});

// Route to list all bundle projects
router.get("/bundle-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM bundle_projects";
        const projects = await exe(sql);
        res.render("admin/bundle-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to display the edit form for a bundle project
router.get("/edit-bundle-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM bundle_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-bundle-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to update a bundle project
router.post("/edit-bundle-project/:id", async function (req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    var zipFile = d.oldZipFile;
    var documentation = d.oldDocumentation;
    var ppt = d.oldPPT;
    var report = d.oldReport;

    if (req.files && req.files.ProjectImage) {
        image = "uploads/" + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/" + image);
    }

    if (req.files && req.files.ProjectZIPFile) {
        zipFile = "uploads/" + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/" + zipFile);
    }

    if (req.files && req.files.Documentation) {
        documentation = "uploads/" + req.files.Documentation.name;
        req.files.Documentation.mv("public/" + documentation);
    }

    if (req.files && req.files.PPT) {
        ppt = "uploads/" + req.files.PPT.name;
        req.files.PPT.mv("public/" + ppt);
    }

    if (req.files && req.files.Report) {
        report = "uploads/" + req.files.Report.name;
        req.files.Report.mv("public/" + report);
    }

    var sql = `UPDATE bundle_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                Price = '${d.Price}', 
                Rating = '${d.Rating}', 
                Author = '${d.Author}', 
                ProjectImage = '${image}', 
                ProjectZIPFile = '${zipFile}', 
                Documentation = '${documentation}', 
                PPT = '${ppt}', 
                Report = '${report}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);

    res.redirect("/admin/bundle-project-list");
});

// Route to delete a bundle project
router.get("/delete-bundle-project/:id", async function (req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM bundle_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/bundle-project-list");
});


//customized projects

// Route to list all customized projects
router.get("/customized-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM `customized_projects`";
        const projects = await exe(sql);
        res.render("admin/customized-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// DELETE project
router.get("/delete-customized-project/:id", async (req, res) => {
    let projectId = req.params.id;
    let sql = `DELETE FROM customized_projects WHERE id = ${projectId}`;
    await exe(sql);
    res.redirect("/admin/customized-project-list");
});

// EDIT project - Render Edit Page
router.get("/edit-customized-project/:id", async (req, res) => {
    let projectId = req.params.id;
    let sql = `SELECT * FROM customized_projects WHERE id = ${projectId}`;
    let [project] = await exe(sql);
    res.render("admin/edit-customized-project", { project });
});

// UPDATE project
router.post("/update-customized-project/:id", async (req, res) => {
    let projectId = req.params.id;
    let { name, email, phone, technology, description } = req.body;
    let sql = `UPDATE customized_projects SET name='${name}', email='${email}', phone='${phone}', technology='${technology}', description='${description}' WHERE id=${projectId}`;
    await exe(sql);
    res.redirect("/admin/customized-project-list");
});




router.get("/add-category", function (req, res) {
    res.render("admin/add-category");  // Make sure the file exists in views/admin/
});

// Add Category Route (POST)
router.post("/save-category", async function (req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var d = req.body;

        var sql = `INSERT INTO categories (name, image, price, description, link) 
                   VALUES ('${d.name}', '${image}', '${d.price}', '${d.description}', '${d.link}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-category");
});


router.get("/view-categories", async function (req, res) {
    var sql = "SELECT * FROM categories";
    var categories = await exe(sql);  // Fetch categories from DB
    res.render("admin/view-categories", { categories });
});

// DELETE category
router.get("/delete-category/:id", async (req, res) => {
    let categoryId = req.params.id;
    let sql = `DELETE FROM categories WHERE id = ${categoryId}`;
    await exe(sql);
    res.redirect("/admin/view-categories");
});

// EDIT category - Render Edit Page
router.get("/edit-category/:id", async (req, res) => {
    let categoryId = req.params.id;
    let sql = `SELECT * FROM categories WHERE id = ${categoryId}`;
    let [category] = await exe(sql);
    res.render("admin/edit-category", { category });
});

// UPDATE category

router.post("/update-category/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { CategoryName, CategoryPrice, CategoryDescription, CategoryLink, OldImage } = req.body;
    let image = OldImage;

    // Handle new image upload
    if (req.files?.CategoryImage) {
      const file = req.files.CategoryImage;
      image = Date.now() + '-' + file.name.replace(/\s+/g, '-');
      await file.mv(path.join(__dirname, '../public/uploads', image));
      
      // Remove old image
      if (OldImage) {
        const oldPath = path.join(__dirname, '../public/uploads', OldImage);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
    }

    // Update database
    await exe(
      `UPDATE categories SET 
       name=?, price=?, description=?, link=?, image=? 
       WHERE id=?`,
      [CategoryName, CategoryPrice, CategoryDescription, CategoryLink, image, id]
    );

    res.redirect("/admin/view-categories");
    
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).send("Error updating category");
  }
});



// Route to fetch all comments
router.get("/contact-request-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM `comments`";
        const comments = await exe(sql);
        res.render("admin/contact-request-list", { comments });
    } catch (error) {
        console.error("Error fetching comments:", error);
        res.status(500).send("Internal Server Error");
    }
});

router.get("/delete-contact/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const sql = "DELETE FROM comments WHERE id = ?";
        await exe(sql, [id]);
        res.redirect("/admin/contact-request-list");
    } catch (error) {
        console.error("Error deleting contact:", error);
        res.status(500).send("Error deleting contact request");
    }
});

// Route to render Add Roadmap page
router.get("/add-roadmap", function (req, res) {
    res.render("admin/add-roadmap");  // Ensure `add-roadmap.ejs` exists in `views/admin/`
});

// Add Roadmap Route (POST)
router.post("/save-roadmap", async function (req, res) {
    if (req.files) {
        var image = Date.now() + "-" + req.files.image.name.replace(/\s+/g, "-");
        req.files.image.mv("public/uploads/" + image);

        var d = req.body;

        var sql = `INSERT INTO roadmaps (title, short_description, image, category, duration) 
                   VALUES ('${d.title}', '${d.short_description}', '${image}', '${d.category}', '${d.duration}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-roadmap");
});

// View all roadmaps
router.get("/view-roadmaps", async function (req, res) {
    var sql = "SELECT * FROM roadmaps";
    var roadmaps = await exe(sql);  // Fetch roadmaps from DB
    res.render("admin/view-roadmaps", { roadmaps });
});

// DELETE roadmap
router.get("/delete-roadmap/:id", async (req, res) => {
    let roadmapId = req.params.id;
    let sql = `DELETE FROM roadmaps WHERE id = ${roadmapId}`;
    await exe(sql);
    res.redirect("/admin/view-roadmaps");
});

// EDIT roadmap - Render Edit Page
router.get("/edit-roadmap/:id", async (req, res) => {
    let roadmapId = req.params.id;
    let sql = `SELECT * FROM roadmaps WHERE id = ${roadmapId}`;
    let [roadmap] = await exe(sql);
    res.render("admin/edit-roadmap", { roadmap });
});

// UPDATE roadmap
router.post("/update-roadmap/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { title, short_description, category, duration, OldImage } = req.body;
      let image = OldImage;
  
      // Handle new image upload
      if (req.files && req.files.image) {
        const file = req.files.image;
        image = Date.now() + "-" + file.name.replace(/\s+/g, "-");
        const uploadPath = path.join(__dirname, "../public/uploads", image);
  
        await file.mv(uploadPath); // Move new image to uploads folder
        
        // Remove old image if it exists
        if (OldImage) {
          const oldImagePath = path.join(__dirname, "../public/uploads", OldImage);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
      }
  
      // Update database
      const sql = `UPDATE roadmaps SET title=?, short_description=?, category=?, duration=?, image=? WHERE id=?`;
      await exe(sql, [title, short_description, category, duration, image, id]);
  
      res.redirect("/admin/view-roadmaps");
      
    } catch (error) {
      console.error("Update error:", error);
      res.status(500).send("Error updating roadmap");
    }
  });


// Route to display add project form
router.get("/add-ecommerce-projects", async function(req, res) {
    res.render("admin/add-ecommerce-projects.ejs");
});

// Route to save new project
router.post("/save-ecommerce-projects", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO ecommerce_projects 
                  (ProjectTitle, ProjectCategory, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                  VALUES 
                  ('${d.title}', '${d.category}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-ecommerce-projects");
});

// Route to list all projects
router.get("/ecommerce-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM ecommerce_projects";
        const projects = await exe(sql);
        res.render("admin/ecommerce-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to display edit form
router.get("/edit-ecommerce-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM ecommerce_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-ecommerce-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Route to update project
router.post("/edit-ecommerce-project/:id", async function (req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE ecommerce_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);

    res.redirect("/admin/ecommerce-project-list");
});

// Route to delete project
router.get("/delete-ecommerce-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM ecommerce_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/ecommerce-project-list");
});


// Add new project form
router.get("/add-web-development-projects", async function(req, res) {
    res.render("admin/add-web-development-projects.ejs");
});

// Save new project
router.post("/save-web-development-projects", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO web_development_projects 
                  (ProjectTitle, ProjectCategory, ProjectDescription, ProjectImage, 
                  ProjectZIPFile, Price, Rating, Technologies, Compatibility) 
                  VALUES 
                  ('${d.title}', '${d.category}', '${d.description}', '${image}', 
                  '${zipFile}', '${d.price}', '${d.rating}', '${d.technologies}', '${d.compatibility}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-web-development-projects");
});

// List all projects
router.get("/web-development-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM web_development_projects";
        const projects = await exe(sql);
        res.render("admin/web-development-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-web-development-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM web_development_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-web-development-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-web-development-project/:id", async function (req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE web_development_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Technologies = '${d.Technologies}',
                Compatibility = '${d.Compatibility}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/web-development-project-list");
});

// Delete project
router.get("/delete-web-development-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM web_development_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/web-development-project-list");
});


// Add Project Form
router.get("/add-fullstack-projects", async (req, res) => {
    res.render("admin/add-fullstack-projects");
});

// Save Project
router.post("/save-fullstack-projects", async (req, res) => {
    if (req.files) {
        const image = prefix + req.files.image.name;
        await req.files.image.mv("public/uploads/" + image);

        let zipFile = "";
        if (req.files.zipFile) {
            zipFile = prefix + req.files.zipFile.name;
            await req.files.zipFile.mv("public/uploads/" + zipFile);
        }

        const { title, category, description, price, rating, author } = req.body;
        
        const sql = `INSERT INTO fullstack_projects 
                    (ProjectTitle, ProjectCategory, ProjectDescription, 
                     ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        
        await exe(sql, [title, category, description, image, zipFile, price, rating, author]);
    }
    res.redirect("/admin/add-fullstack-projects");
});

// Projects List
router.get("/fullstack-project-list", async (req, res) => {
    const projects = await exe("SELECT * FROM fullstack_projects");
    res.render("admin/fullstack-project-list", { projects });
});

// Edit Project Form
router.get("/edit-fullstack-project/:id", async (req, res) => {
    const [project] = await exe("SELECT * FROM fullstack_projects WHERE ProjectID = ?", [req.params.id]);
    res.render("admin/edit-fullstack-project", { project });
});

// Update Project
router.post("/edit-fullstack-project/:id", async (req, res) => {
    const { ProjectTitle, ProjectCategory, ProjectDescription, Price, Rating, Author, oldImage, oldZIPFile } = req.body;
    const projectId = req.params.id;

    let image = oldImage;
    let zipFile = oldZIPFile;

    if (req.files?.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        await req.files.ProjectImage.mv("public/uploads/" + image);
    }

    if (req.files?.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        await req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    const sql = `UPDATE fullstack_projects SET 
                ProjectTitle = ?, ProjectCategory = ?, ProjectDescription = ?,
                ProjectImage = ?, ProjectZIPFile = ?, Price = ?, Rating = ?, Author = ?
                WHERE ProjectID = ?`;
    
    await exe(sql, [ProjectTitle, ProjectCategory, ProjectDescription, image, zipFile, 
                   Price, Rating, Author, projectId]);

    res.redirect("/admin/fullstack-project-list");
});

// Delete Project
router.get("/delete-fullstack-project/:id", async (req, res) => {
    await exe("DELETE FROM fullstack_projects WHERE ProjectID = ?", [req.params.id]);
    res.redirect("/admin/fullstack-project-list");
});

// Add new mobile app project
router.get("/add-mobile-project", async function(req, res) {
    res.render("admin/add-mobile-project.ejs");
});

// Save mobile app project
router.post("/save-mobile-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO mobile_projects (ProjectTitle, ProjectCategory, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.category}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-mobile-project");
});

// List all mobile projects
router.get("/mobile-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM mobile_projects";
        const projects = await exe(sql);
        res.render("admin/mobile-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit mobile project form
router.get("/edit-mobile-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM mobile_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-mobile-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update mobile project
router.post("/edit-mobile-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE mobile_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectCategory = '${d.ProjectCategory}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/mobile-project-list");
});

// Delete mobile project
router.get("/delete-mobile-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM mobile_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/mobile-project-list");
});

// AI/ML/IoT Projects Routes

// Add new project
router.get("/add-ai-project", async function(req, res) {
    res.render("admin/add-ai-project.ejs");
});

// Save project
router.post("/save-ai-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO ai_projects (ProjectTitle, ProjectType, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.type}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-ai-project");
});

// List all projects
router.get("/ai-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM ai_projects";
        const projects = await exe(sql);
        res.render("admin/ai-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-ai-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM ai_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-ai-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-ai-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE ai_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectType = '${d.ProjectType}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/ai-project-list");
});

// Delete project
router.get("/delete-ai-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM ai_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/ai-project-list");
});

// Data Science & Big Data Projects Routes

// Add new project
router.get("/add-ds-project", async function(req, res) {
    res.render("admin/add-ds-project.ejs");
});

// Save project
router.post("/save-ds-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO ds_projects (ProjectTitle, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-ds-project");
});

// List all projects
router.get("/ds-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM ds_projects";
        const projects = await exe(sql);
        res.render("admin/ds-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-ds-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM ds_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-ds-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-ds-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE ds_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/ds-project-list");
});

// Delete project
router.get("/delete-ds-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM ds_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/ds-project-list");
});

// Gaming Projects Routes

// Add new project
router.get("/add-gaming-project", async function(req, res) {
    res.render("admin/add-gaming-project.ejs");
});

// Save project
router.post("/save-gaming-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO gaming_projects (ProjectTitle, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-gaming-project");
});

// List all projects
router.get("/gaming-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM gaming_projects";
        const projects = await exe(sql);
        res.render("admin/gaming-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-gaming-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM gaming_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-gaming-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-gaming-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE gaming_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/gaming-project-list");
});

// Delete project
router.get("/delete-gaming-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM gaming_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/gaming-project-list");
});


// Cyber Security Projects Routes

// Add new project
router.get("/add-cyber-project", async function(req, res) {
    res.render("admin/add-cyber-project.ejs");
});

// Save project
router.post("/save-cyber-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO cyber_projects (ProjectTitle, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-cyber-project");
});

// List all projects
router.get("/cyber-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM cyber_projects";
        const projects = await exe(sql);
        res.render("admin/cyber-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-cyber-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM cyber_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-cyber-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-cyber-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE cyber_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/cyber-project-list");
});

// Delete project
router.get("/delete-cyber-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM cyber_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/cyber-project-list");
});

// Blockchain Projects Routes

// Add new project
router.get("/add-blockchain-project", async function(req, res) {
    res.render("admin/add-blockchain-project.ejs");
});

// Save project
router.post("/save-blockchain-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO blockchain_projects (ProjectTitle, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-blockchain-project");
});

// List all projects
router.get("/blockchain-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM blockchain_projects";
        const projects = await exe(sql);
        res.render("admin/blockchain-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-blockchain-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM blockchain_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-blockchain-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-blockchain-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE blockchain_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/blockchain-project-list");
});

// Delete project
router.get("/delete-blockchain-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM blockchain_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/blockchain-project-list");
});

// Cloud & DevOps Projects Routes

// Add new project
router.get("/add-cloud-project", async function(req, res) {
    res.render("admin/add-cloud-project.ejs");
});

// Save project
router.post("/save-cloud-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO cloud_projects (ProjectTitle, ProjectType, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.type}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-cloud-project");
});

// List all projects
router.get("/cloud-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM cloud_projects";
        const projects = await exe(sql);
        res.render("admin/cloud-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-cloud-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM cloud_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-cloud-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-cloud-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE cloud_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectType = '${d.ProjectType}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/cloud-project-list");
});

// Delete project
router.get("/delete-cloud-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM cloud_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/cloud-project-list");
});


// E-Learning Projects Routes

// Add new project
router.get("/add-elearning-project", async function(req, res) {
    res.render("admin/add-elearning-project.ejs");
});

// Save project
router.post("/save-elearning-project", async function(req, res) {
    if (req.files) {
        var image = prefix + req.files.image.name;
        req.files.image.mv("public/uploads/" + image);

        var zipFile = req.files?.zipFile ? prefix + req.files.zipFile.name : "";
        if (zipFile) req.files.zipFile.mv("public/uploads/" + zipFile);

        var d = req.body;

        var sql = `INSERT INTO elearning_projects (ProjectTitle, ProjectDescription, ProjectImage, ProjectZIPFile, Price, Rating, Author) 
                   VALUES ('${d.title}', '${d.description}', '${image}', '${zipFile}', '${d.price}', '${d.rating}', '${d.author}')`;

        var data = await exe(sql);
    }
    res.redirect("/admin/add-elearning-project");
});

// List all projects
router.get("/elearning-project-list", async (req, res) => {
    try {
        const sql = "SELECT * FROM elearning_projects";
        const projects = await exe(sql);
        res.render("admin/elearning-project-list", { projects });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Edit project form
router.get("/edit-elearning-project/:id", async (req, res) => {
    try {
        const sql = "SELECT * FROM elearning_projects WHERE ProjectID = ?";
        const projects = await exe(sql, [req.params.id]);

        if (!projects.length) return res.status(404).send("Project not found");

        res.render("admin/edit-elearning-project", { project: projects[0] });
    } catch (error) {
        res.status(500).send("Server Error");
    }
});

// Update project
router.post("/edit-elearning-project/:id", async function(req, res) {
    var d = req.body;
    var projectId = req.params.id;

    var image = d.oldImage;
    if (req.files && req.files.ProjectImage) {
        image = prefix + req.files.ProjectImage.name;
        req.files.ProjectImage.mv("public/uploads/" + image);
    }

    var zipFile = d.oldZIPFile;
    if (req.files && req.files.ProjectZIPFile) {
        zipFile = prefix + req.files.ProjectZIPFile.name;
        req.files.ProjectZIPFile.mv("public/uploads/" + zipFile);
    }

    var sql = `UPDATE elearning_projects SET 
                ProjectTitle = '${d.ProjectTitle}', 
                ProjectDescription = '${d.ProjectDescription}', 
                ProjectImage = '${image}',
                ProjectZIPFile = '${zipFile}',
                Price = '${d.Price}', 
                Rating = '${d.Rating}',
                Author = '${d.Author}'
               WHERE ProjectID = '${projectId}'`;

    var data = await exe(sql);
    res.redirect("/admin/elearning-project-list");
});

// Delete project
router.get("/delete-elearning-project/:id", async function(req, res) {
    var id = req.params.id;
    var data = await exe(`DELETE FROM elearning_projects WHERE ProjectID = '${id}'`);
    res.redirect("/admin/elearning-project-list");
});


module.exports = router;
