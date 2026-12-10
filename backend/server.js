require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./config/db");

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (_req, res) =>
  res.json({ status: "OK", message: "BlogHub Backend API is running. Try /api/health or /api/posts" })
);

app.get("/api/health", (_req, res) =>
  res.json({ status: "OK", message: "BlogHub Relational API is running smoothly" })
);

let initPromise = null;
function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await db.query("SELECT 1");
      await db.initializeDatabase();
      await seedInitialData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(async (_req, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    console.error("Database initialization failed:", err.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.post("/api/contact", require("./controllers/postController").submitContact);

app.use((err, _req, res, _next) => {
  console.error("Express Error:", err);
  res.status(err.status || 400).json({ message: err.message || "Request failed" });
});

const PORT = process.env.PORT || 5000;

async function seedInitialData() {

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bloghub.com").toLowerCase();
  const [adminExists] = await db.execute("SELECT id FROM users WHERE email = ?", [adminEmail]);
  let adminId;
  if (!adminExists.length) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123", 10);
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash, role, bio, avatar_url) VALUES (?, ?, ?, 'admin', ?, ?)",
      [
        process.env.ADMIN_NAME || "Platform Administrator",
        adminEmail,
        hash,
        "Super Administrator managing users, content moderation, and platform settings.",
        "https://i.pravatar.cc/150?img=60",
      ]
    );
    adminId = result.insertId;
    console.log("Default admin created:", adminEmail);
  } else {
    adminId = adminExists[0].id;
  }

  const authorEmail = "alex@example.com";
  const [authorExists] = await db.execute("SELECT id FROM users WHERE email = ?", [authorEmail]);
  let authorId;
  if (!authorExists.length) {
    const hash = await bcrypt.hash("User@123", 10);
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash, role, bio, avatar_url) VALUES (?, ?, ?, 'user', ?, ?)",
      [
        "Alex Johnson",
        authorEmail,
        hash,
        "Software Engineer and Tech Writer specializing in scalable systems, database design, and modern JavaScript frameworks.",
        "https://i.pravatar.cc/150?img=11",
      ]
    );
    authorId = result.insertId;
    console.log("Sample author created:", authorEmail);
  } else {
    authorId = authorExists[0].id;
  }

  const [postCount] = await db.query("SELECT COUNT(*) AS total FROM posts");
  if (postCount[0].total === 0) {
    const SAMPLE_ARTICLES = [
      {
        title: "Building Scalable Full-Stack Apps with React, Express, and MySQL",
        slug: "building-scalable-full-stack-apps",
        content: `Modern web applications demand strong guarantees around data consistency, user authorization, and maintainable component hierarchies. When shifting from unconstrained document stores to a relational database like MySQL, the database schema demands normalization into Third Normal Form (3NF).\n\nUnder 1NF, every attribute must contain single, atomic values. In conventional MongoDB documents, tags, likes, and bookmarks were frequently embedded directly as arrays inside post objects. In MySQL, these arrays are decomposed into standalone tables such as tags and junction tables like post_tags.\n\nThe presentation layer (React SPA) connects to the Node.js Express REST API using Axios bearer tokens. The controllers validate the incoming payloads using express-validator, pass them to Sequelize/MySQL models, and persist records with parameterized queries.`,
        cover_image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80",
        status: "published",
        tags: ["Full-Stack", "React", "Database", "Node.js"],
      },
      {
        title: "Relational Database Normalization: 1NF to 3NF Explained",
        slug: "database-normalization-explained",
        content: `A comprehensive beginner-friendly guide to database design, foreign keys, and avoiding data anomalies.\n\nFirst Normal Form enforces atomicity. Second Normal Form eliminates partial key dependencies. Third Normal Form guarantees that non-prime attributes are non-transitively dependent on the primary key.`,
        cover_image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=1200&auto=format&fit=crop&q=80",
        status: "published",
        tags: ["Database", "MySQL"],
      },
      {
        title: "Mastering Material UI in Modern Web Development",
        slug: "mastering-material-ui",
        content: `How to leverage MUI components, themes, and responsive design to build polished UI layouts rapidly.\n\nMaterial UI provides atomic component primitives that allow engineering responsive dashboards, accessible data tables, and cohesive design tokens effortlessly.`,
        cover_image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80",
        status: "published",
        tags: ["Frontend", "React"],
      },
      {
        title: "Securing REST APIs with JWT & Role-Based Access Control",
        slug: "securing-rest-apis-jwt-rbac",
        content: `Practical implementation of stateless token verification, password hashing, and user role guards.\n\nJWT tokens signed with high-entropy secrets allow client applications to authenticate without server-side session stores, while middleware checks ensure role-based permissions are enforced strictly.`,
        cover_image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80",
        status: "published",
        tags: ["Security", "Backend"],
      },
      {
        title: "Clean Architecture with Sequelize ORM in Express",
        slug: "clean-architecture-sequelize-express",
        content: `Structure controllers, models, and migrations effectively for enterprise-level Node.js backends.\n\nSeparation of concerns between routers, business logic controllers, and database access objects ensures your codebase remains maintainable as complexity scales.`,
        cover_image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80",
        status: "published",
        tags: ["Backend", "Node.js"],
      },
      {
        title: "Draft Guide: Advanced SQL Indexing Strategies",
        slug: "draft-advanced-sql-indexing",
        content: `Understanding B-Trees, Composite Indexes, and Query Execution Plans in MySQL 8.0.`,
        cover_image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80",
        status: "draft",
        tags: ["Database", "Writing"],
      },
    ];

    for (const art of SAMPLE_ARTICLES) {
      const [result] = await db.execute(
        "INSERT INTO posts (author_id, title, slug, content, cover_image, status) VALUES (?, ?, ?, ?, ?, ?)",
        [authorId, art.title, art.slug, art.content, art.cover_image, art.status]
      );
      const newPostId = result.insertId;

      for (const tName of art.tags) {
        let [tagRow] = await db.execute("SELECT id FROM tags WHERE name = ?", [tName]);
        let tId;
        if (tagRow.length) {
          tId = tagRow[0].id;
        } else {
          const [ins] = await db.execute("INSERT INTO tags (name) VALUES (?)", [tName]);
          tId = ins.insertId;
        }
        await db.execute("INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)", [newPostId, tId]);
      }

      if (art.status === "published") {
        await db.execute(
          "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
          [newPostId, adminId, "Great explanation! This matches WPT Mini Project requirements perfectly."]
        );

        await db.execute("INSERT IGNORE INTO post_likes (user_id, post_id) VALUES (?, ?)", [adminId, newPostId]);
      }
    }
    console.log("Seeded sample blog posts, tags, and comments successfully!");
  }
}

async function start() {
  try {
    await ensureInitialized();
    console.log("Connected to MySQL server!");

    app.listen(PORT, () => {
      console.log(`BlogHub Backend API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Startup failed. Check MySQL and .env settings:", err.message);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  start();
}

module.exports = app;
