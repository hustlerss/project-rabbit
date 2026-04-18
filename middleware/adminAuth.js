function adminAuth(req, res, next) {
    if (req.session && req.session.adminUser) return next();
    res.redirect("/admin/login");
}
module.exports = adminAuth;
