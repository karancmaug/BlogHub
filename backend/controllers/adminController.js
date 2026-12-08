const db = require("../config/db");

exports.getDashboard = async (_req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query("SELECT COUNT(*) AS totalUsers FROM users");
    const [[{ totalPosts }]] = await db.query("SELECT COUNT(*) AS totalPosts FROM posts WHERE status = 'published'");
    const [[{ totalDrafts }]] = await db.query("SELECT COUNT(*) AS totalDrafts FROM posts WHERE status = 'draft'");
    const [[{ totalComments }]] = await db.query("SELECT COUNT(*) AS totalComments FROM comments");
    const [[{ totalInquiries }]] = await db.query("SELECT COUNT(*) AS totalInquiries FROM contact_messages WHERE status = 'new'");

    res.json({
      counts: {
        totalUsers,
        totalPosts,
        totalDrafts,
        totalComments,
        totalInquiries,
      },
      totalUsers,
      totalPosts,
      totalDrafts,
      totalComments,
      totalInquiries,
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    res.status(500).json({ message: "Could not load admin metrics" });
  }
};

exports.listUsers = async (_req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role, avatar_url, 'Active' AS status, created_at, (SELECT COUNT(*) FROM posts WHERE author_id = users.id) AS posts_count FROM users ORDER BY created_at DESC"
    );
    res.json({ users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch registered users" });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { role } = req.body;
    if (!["user", "editor", "admin"].includes(role?.toLowerCase())) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    await db.execute("UPDATE users SET role = ? WHERE id = ?", [role.toLowerCase(), userId]);
    res.json({ message: "User role updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update user role" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (userId === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own admin account" });
    }

    await db.execute("DELETE FROM users WHERE id = ?", [userId]);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete user" });
  }
};

exports.listModeration = async (_req, res) => {
  try {
    const [postRows] = await db.query(`
      SELECT p.id, 'Post' AS type, p.title, u.name AS author, p.title AS target,
             p.created_at AS date,
             CASE WHEN p.status = 'published' THEN 'Approved' ELSE 'Pending' END AS status
      FROM posts p
      JOIN users u ON u.id = p.author_id
      ORDER BY p.created_at DESC
      LIMIT 10
    `);

    const [commentRows] = await db.query(`
      SELECT c.id, 'Comment' AS type, c.content AS title, u.name AS author,
             CONCAT('Post #', c.post_id) AS target, c.created_at AS date,
             'Approved' AS status
      FROM comments c
      JOIN users u ON u.id = c.user_id
      ORDER BY c.created_at DESC
      LIMIT 10
    `);

    res.json({
      posts: postRows,
      comments: commentRows,
      items: [...postRows, ...commentRows],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch moderation items" });
  }
};

exports.moderateAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, type } = req.body;

    if (type === "Post") {
      if (action === "approve") {
        await db.execute("UPDATE posts SET status = 'published' WHERE id = ?", [id]);
      } else if (action === "delete") {
        await db.execute("DELETE FROM posts WHERE id = ?", [id]);
      }
    } else if (type === "Comment") {
      if (action === "delete") {
        await db.execute("DELETE FROM comments WHERE id = ?", [id]);
      }
    }

    res.json({ message: `Moderation action '${action}' applied successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not complete moderation action" });
  }
};

exports.listInquiries = async (_req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name AS sender, name, email, subject, message, status, created_at FROM contact_messages ORDER BY created_at DESC"
    );
    res.json({ inquiries: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch contact inquiries" });
  }
};

exports.updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status = "replied" } = req.body;
    await db.execute("UPDATE contact_messages SET status = ? WHERE id = ?", [status, id]);
    res.json({ message: "Inquiry status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update inquiry status" });
  }
};

exports.deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute("DELETE FROM contact_messages WHERE id = ?", [id]);
    res.json({ message: "Inquiry deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete inquiry" });
  }
};
