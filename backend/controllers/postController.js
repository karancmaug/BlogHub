const db = require("../config/db");

function generateSlug(title) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base}-${Date.now().toString().slice(-4)}`;
}

// 1. List Posts (Public, paginated, searchable by title & filterable by tag)
exports.listPosts = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const tag = (req.query.tag || "").trim();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 9));
    const offset = (page - 1) * limit;
    const currentUserId = req.user ? req.user.id : 0;

    let query = `
      SELECT DISTINCT p.id, p.author_id, p.title, p.slug, p.content, p.cover_image, p.status, p.created_at, p.updated_at,
             u.name AS author_name, u.avatar_url AS author_avatar, u.bio AS author_bio,
             (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS like_count,
             (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
             EXISTS(SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = ?) AS liked_by_me,
             EXISTS(SELECT 1 FROM bookmarks bm WHERE bm.post_id = p.id AND bm.user_id = ?) AS bookmarked_by_me
      FROM posts p
      JOIN users u ON u.id = p.author_id
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      WHERE p.status = 'published'
    `;
    const params = [currentUserId, currentUserId];

    if (q) {
      query += ` AND (p.title LIKE ? OR p.content LIKE ?)`;
      params.push(`%${q}%`, `%${q}%`);
    }

    if (tag && tag.toLowerCase() !== "all") {
      query += ` AND t.name = ?`;
      params.push(tag);
    }

    query += ` ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const [rows] = await db.query(query, params);

    // Fetch tags for each post
    for (const post of rows) {
      const [tagRows] = await db.execute(
        `SELECT t.id, t.name FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?`,
        [post.id]
      );
      post.tags = tagRows.map((t) => t.name);
    }

    // Count total for pagination
    let countQuery = `
      SELECT COUNT(DISTINCT p.id) AS total
      FROM posts p
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      WHERE p.status = 'published'
    `;
    const countParams = [];
    if (q) {
      countQuery += ` AND (p.title LIKE ? OR p.content LIKE ?)`;
      countParams.push(`%${q}%`, `%${q}%`);
    }
    if (tag && tag.toLowerCase() !== "all") {
      countQuery += ` AND t.name = ?`;
      countParams.push(tag);
    }
    const [countRows] = await db.query(countQuery, countParams);
    const total = countRows[0].total;

    res.json({
      posts: rows,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ message: "Could not fetch posts" });
  }
};

// 2. Get Single Post (by ID or Slug)
exports.getPost = async (req, res) => {
  try {
    const identifier = req.params.slugOrId;
    const currentUserId = req.user ? req.user.id : 0;
    const isNumeric = /^\d+$/.test(identifier);

    let query = `
      SELECT p.*,
             u.name AS author_name, u.avatar_url AS author_avatar, u.bio AS author_bio, u.email AS author_email,
             (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS like_count,
             (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
             EXISTS(SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = ?) AS liked_by_me,
             EXISTS(SELECT 1 FROM bookmarks bm WHERE bm.post_id = p.id AND bm.user_id = ?) AS bookmarked_by_me
      FROM posts p
      JOIN users u ON u.id = p.author_id
      WHERE ${isNumeric ? "p.id = ?" : "p.slug = ?"}
    `;

    const [rows] = await db.execute(query, [currentUserId, currentUserId, identifier]);
    if (!rows.length) return res.status(404).json({ message: "Post not found" });

    const post = rows[0];

    // If draft, only author or admin can view
    if (post.status === "draft") {
      if (!req.user || (req.user.id !== post.author_id && req.user.role !== "admin")) {
        return res.status(403).json({ message: "This draft article is private." });
      }
    }

    // Fetch tags
    const [tagRows] = await db.execute(
      `SELECT t.id, t.name FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?`,
      [post.id]
    );
    post.tags = tagRows.map((t) => t.name);

    // Fetch comments
    const [comments] = await db.execute(
      `SELECT c.id, c.content, c.created_at, u.id AS user_id, u.name, u.avatar_url
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.post_id = ?
       ORDER BY c.created_at DESC`,
      [post.id]
    );
    post.comments = comments;

    res.json(post);
  } catch (err) {
    console.error("Error fetching post:", err);
    res.status(500).json({ message: "Could not fetch post" });
  }
};

// 3. Create Post (Transactional: saves post and maps tags in 3NF post_tags)
exports.createPost = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { title, content, status = "published", tags = [] } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    await connection.beginTransaction();

    const slug = generateSlug(title);
    const coverImage = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.cover_image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80";

    const [postResult] = await connection.execute(
      "INSERT INTO posts (author_id, title, slug, content, cover_image, status) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.id, title.trim(), slug, content.trim(), coverImage, status]
    );
    const postId = postResult.insertId;

    // Parse and upsert tags
    let tagList = Array.isArray(tags) ? tags : typeof tags === "string" ? tags.split(",") : [];
    tagList = tagList.map((t) => t.trim()).filter(Boolean);

    for (const tagName of tagList) {
      // Upsert into tags table
      let [existingTag] = await connection.execute("SELECT id FROM tags WHERE name = ?", [tagName]);
      let tagId;
      if (existingTag.length > 0) {
        tagId = existingTag[0].id;
      } else {
        const [newTag] = await connection.execute("INSERT INTO tags (name) VALUES (?)", [tagName]);
        tagId = newTag.insertId;
      }
      // Insert into post_tags junction table
      await connection.execute("INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)", [postId, tagId]);
    }

    await connection.commit();

    res.status(201).json({
      message: status === "draft" ? "Draft saved successfully" : "Article published successfully!",
      postId,
      slug,
      post: { id: postId, slug },
    });
  } catch (err) {
    await connection.rollback();
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Could not create article" });
  } finally {
    connection.release();
  }
};

// 4. Update Post
exports.updatePost = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const postId = req.params.id;
    const [rows] = await connection.execute("SELECT * FROM posts WHERE id = ?", [postId]);
    if (!rows.length) return res.status(404).json({ message: "Post not found" });

    const post = rows[0];
    if (req.user.role !== "admin" && post.author_id !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    await connection.beginTransaction();

    const title = req.body.title?.trim() || post.title;
    const content = req.body.content?.trim() || post.content;
    const status = req.body.status || post.status;
    const coverImage = req.file ? `/uploads/${req.file.filename}` : req.body.cover_image || post.cover_image;

    await connection.execute(
      "UPDATE posts SET title = ?, content = ?, cover_image = ?, status = ? WHERE id = ?",
      [title, content, coverImage, status, postId]
    );

    if (req.body.tags !== undefined) {
      let tagList = Array.isArray(req.body.tags) ? req.body.tags : typeof req.body.tags === "string" ? req.body.tags.split(",") : [];
      tagList = tagList.map((t) => t.trim()).filter(Boolean);

      // Clear existing tags
      await connection.execute("DELETE FROM post_tags WHERE post_id = ?", [postId]);

      for (const tagName of tagList) {
        let [existingTag] = await connection.execute("SELECT id FROM tags WHERE name = ?", [tagName]);
        let tagId;
        if (existingTag.length > 0) {
          tagId = existingTag[0].id;
        } else {
          const [newTag] = await connection.execute("INSERT INTO tags (name) VALUES (?)", [tagName]);
          tagId = newTag.insertId;
        }
        await connection.execute("INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)", [postId, tagId]);
      }
    }

    await connection.commit();
    res.json({ message: "Article updated successfully", postId, slug: post.slug, post: { id: postId, slug: post.slug } });
  } catch (err) {
    await connection.rollback();
    console.error("Error updating post:", err);
    res.status(500).json({ message: "Could not update article" });
  } finally {
    connection.release();
  }
};

// 5. Delete Post
exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const [rows] = await db.execute("SELECT author_id FROM posts WHERE id = ?", [postId]);
    if (!rows.length) return res.status(404).json({ message: "Post not found" });

    if (req.user.role !== "admin" && rows[0].author_id !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await db.execute("DELETE FROM posts WHERE id = ?", [postId]);
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ message: "Could not delete post" });
  }
};

// 6. User's Dashboard Posts (Published, Drafts, Bookmarks)
exports.myDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;

    // Published posts
    const [published] = await db.execute(
      `SELECT p.id, p.title, p.slug, p.status, p.created_at, p.cover_image,
              (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS likes,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS views
       FROM posts p
       WHERE p.author_id = ? AND p.status = 'published'
       ORDER BY p.created_at DESC`,
      [userId]
    );

    // Draft posts
    const [drafts] = await db.execute(
      `SELECT p.id, p.title, p.slug, p.status, p.updated_at AS lastModified
       FROM posts p
       WHERE p.author_id = ? AND p.status = 'draft'
       ORDER BY p.updated_at DESC`,
      [userId]
    );
    for (const draft of drafts) {
      const [tagRows] = await db.execute(
        `SELECT t.name FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?`,
        [draft.id]
      );
      draft.tags = tagRows.map((t) => t.name);
    }

    // Bookmarked posts
    const [bookmarked] = await db.execute(
      `SELECT p.id, p.title, p.slug, p.cover_image, u.name AS author, p.created_at
       FROM bookmarks b
       JOIN posts p ON p.id = b.post_id
       JOIN users u ON u.id = p.author_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [userId]
    );

    res.json({
      published,
      drafts,
      bookmarked,
    });
  } catch (err) {
    console.error("Error loading dashboard posts:", err);
    res.status(500).json({ message: "Could not load user dashboard data" });
  }
};

// 7. Toggle Like
exports.toggleLike = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const userId = req.user.id;

    const [post] = await db.execute("SELECT id FROM posts WHERE id = ?", [postId]);
    if (!post.length) return res.status(404).json({ message: "Post not found" });

    const [existing] = await db.execute(
      "SELECT * FROM post_likes WHERE user_id = ? AND post_id = ?",
      [userId, postId]
    );

    let liked = false;
    if (existing.length) {
      await db.execute("DELETE FROM post_likes WHERE user_id = ? AND post_id = ?", [userId, postId]);
      liked = false;
    } else {
      await db.execute("INSERT INTO post_likes (user_id, post_id) VALUES (?, ?)", [userId, postId]);
      liked = true;
    }

    const [[{ totalLikes }]] = await db.execute(
      "SELECT COUNT(*) AS totalLikes FROM post_likes WHERE post_id = ?",
      [postId]
    );

    res.json({ message: liked ? "Post liked" : "Like removed", liked, totalLikes });
  } catch (err) {
    console.error("Error toggling like:", err);
    res.status(500).json({ message: "Could not update like status" });
  }
};

// 8. Toggle Bookmark
exports.toggleBookmark = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const userId = req.user.id;

    const [post] = await db.execute("SELECT id FROM posts WHERE id = ?", [postId]);
    if (!post.length) return res.status(404).json({ message: "Post not found" });

    const [existing] = await db.execute(
      "SELECT * FROM bookmarks WHERE user_id = ? AND post_id = ?",
      [userId, postId]
    );

    let bookmarked = false;
    if (existing.length) {
      await db.execute("DELETE FROM bookmarks WHERE user_id = ? AND post_id = ?", [userId, postId]);
      bookmarked = false;
    } else {
      await db.execute("INSERT INTO bookmarks (user_id, post_id) VALUES (?, ?)", [userId, postId]);
      bookmarked = true;
    }

    res.json({ message: bookmarked ? "Article saved to bookmarks" : "Bookmark removed", bookmarked });
  } catch (err) {
    console.error("Error toggling bookmark:", err);
    res.status(500).json({ message: "Could not update bookmark status" });
  }
};

// 9. Add Comment
exports.addComment = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const content = (req.body.content || req.body.comment || "").trim();
    if (!content) return res.status(400).json({ message: "Comment cannot be empty" });

    const [post] = await db.execute("SELECT id FROM posts WHERE id = ?", [postId]);
    if (!post.length) return res.status(404).json({ message: "Post not found" });

    const [result] = await db.execute(
      "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
      [postId, req.user.id, content]
    );

    const [user] = await db.execute("SELECT name, avatar_url FROM users WHERE id = ?", [req.user.id]);

    res.status(201).json({
      message: "Comment posted",
      comment: {
        id: result.insertId,
        content,
        created_at: new Date(),
        user_id: req.user.id,
        name: user[0]?.name || "User",
        avatar_url: user[0]?.avatar_url,
      },
    });
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ message: "Could not post comment" });
  }
};

// 10. Delete Comment
exports.deleteComment = async (req, res) => {
  try {
    const commentId = Number(req.params.id);
    const [rows] = await db.execute("SELECT user_id FROM comments WHERE id = ?", [commentId]);
    if (!rows.length) return res.status(404).json({ message: "Comment not found" });

    if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    await db.execute("DELETE FROM comments WHERE id = ?", [commentId]);
    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ message: "Could not delete comment" });
  }
};

// 11. Author Public Profile (with stats & paginated articles)
exports.getAuthorProfile = async (req, res) => {
  try {
    const authorId = Number(req.params.id);
    const [userRows] = await db.execute(
      "SELECT id, name, role, bio, avatar_url, created_at FROM users WHERE id = ?",
      [authorId]
    );
    if (!userRows.length) return res.status(404).json({ message: "Author not found" });

    const author = userRows[0];

    const [[{ totalPosts }]] = await db.execute(
      "SELECT COUNT(*) AS totalPosts FROM posts WHERE author_id = ? AND status = 'published'",
      [authorId]
    );

    const [[{ totalLikes }]] = await db.execute(
      "SELECT COUNT(*) AS totalLikes FROM post_likes pl JOIN posts p ON p.id = pl.post_id WHERE p.author_id = ?",
      [authorId]
    );

    const [[{ totalBookmarks }]] = await db.execute(
      "SELECT COUNT(*) AS totalBookmarks FROM bookmarks bm JOIN posts p ON p.id = bm.post_id WHERE p.author_id = ?",
      [authorId]
    );

    const [articles] = await db.execute(
      `SELECT p.id, p.title, p.slug, p.content, p.cover_image, p.created_at,
              (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) AS likes
       FROM posts p
       WHERE p.author_id = ? AND p.status = 'published'
       ORDER BY p.created_at DESC`,
      [authorId]
    );

    for (const art of articles) {
      const [tagRows] = await db.execute(
        `SELECT t.name FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?`,
        [art.id]
      );
      art.tags = tagRows.map((t) => t.name);
    }

    res.json({
      author: {
        ...author,
        stats: {
          totalPosts,
          totalLikes,
          totalBookmarks,
        },
      },
      articles,
    });
  } catch (err) {
    console.error("Error fetching author profile:", err);
    res.status(500).json({ message: "Could not fetch author profile" });
  }
};

// 12. Submit Contact Form Message
exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: "All contact inquiry fields are required" });
    }

    await db.execute(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim(), subject.trim(), message.trim()]
    );

    res.status(201).json({ message: "Your message has been received! We will get back to you shortly." });
  } catch (err) {
    console.error("Error submitting contact inquiry:", err);
    res.status(500).json({ message: "Could not submit contact inquiry" });
  }
};

// 13. Get all tags
exports.getAllTags = async (_req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name FROM tags ORDER BY name ASC");
    res.json(rows.map((r) => r.name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load tags" });
  }
};
