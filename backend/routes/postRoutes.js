const router = require("express").Router();
const posts = require("../controllers/postController");
const { authenticate, optionalAuth } = require("../middleware/authMiddleware");
const upload = require("../utils/upload");

router.get("/tags", posts.getAllTags);
router.get("/author/:id", posts.getAuthorProfile);
router.post("/contact", posts.submitContact);
router.get("/", optionalAuth, posts.listPosts);

router.get("/user/dashboard", authenticate, posts.myDashboardData);

router.get("/:slugOrId", optionalAuth, posts.getPost);

router.post("/", authenticate, upload.single("image"), posts.createPost);
router.put("/:id", authenticate, upload.single("image"), posts.updatePost);
router.delete("/:id", authenticate, posts.deletePost);

router.post("/:id/like", authenticate, posts.toggleLike);
router.post("/:id/bookmark", authenticate, posts.toggleBookmark);
router.post("/:id/comments", authenticate, posts.addComment);
router.delete("/comments/:id", authenticate, posts.deleteComment);

module.exports = router;
