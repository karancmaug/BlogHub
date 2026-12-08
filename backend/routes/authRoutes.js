const router = require("express").Router();
const auth = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");
const upload = require("../utils/upload");

router.post("/register", upload.single("image"), auth.register);
router.post("/login", auth.login);
router.get("/me", authenticate, auth.getMe);
router.put("/profile", authenticate, upload.single("image"), auth.updateProfile);

module.exports = router;
