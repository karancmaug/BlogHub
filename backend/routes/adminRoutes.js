const router = require("express").Router();
const admin = require("../controllers/adminController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/dashboard", authorizeRoles("admin"), admin.getDashboard);

router.get("/users", authorizeRoles("admin"), admin.listUsers);
router.put("/users/:id/role", authorizeRoles("admin"), admin.updateUserRole);
router.delete("/users/:id", authorizeRoles("admin"), admin.deleteUser);

router.get("/moderation", authorizeRoles("admin", "editor"), admin.listModeration);
router.post("/moderation/:id", authorizeRoles("admin", "editor"), admin.moderateAction);

router.get("/inquiries", authorizeRoles("admin"), admin.listInquiries);
router.put("/inquiries/:id", authorizeRoles("admin"), admin.updateInquiryStatus);
router.delete("/inquiries/:id", authorizeRoles("admin"), admin.deleteInquiry);

module.exports = router;
