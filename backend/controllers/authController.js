const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

function makeToken(user) {
  return jwt.sign(
    { id: user.id, role: (user.role || "user").toLowerCase() },
    process.env.JWT_SECRET || "default_jwt_secret",
    { expiresIn: "7d" }
  );
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, bio } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    const cleanEmail = email.toLowerCase().trim();
    const [existing] = await db.execute("SELECT id FROM users WHERE email = ?", [cleanEmail]);
    if (existing.length) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hash = await bcrypt.hash(password, 10);
    const avatarUrl = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash, role, bio, avatar_url) VALUES (?, ?, ?, 'user', ?, ?)",
      [name.trim(), cleanEmail, hash, bio?.trim() || null, avatarUrl]
    );

    const user = {
      id: result.insertId,
      name: name.trim(),
      email: cleanEmail,
      role: "user",
      bio: bio?.trim() || "",
      avatar_url: avatarUrl,
    };

    const token = makeToken(user);
    res.status(201).json({
      message: "Registration successful!",
      token,
      user,
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: "Registration failed due to server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const cleanEmail = email.toLowerCase().trim();
    const [rows] = await db.execute(
      "SELECT id, name, email, password_hash, role, bio, avatar_url FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (!rows.length) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = makeToken(user);
    const { password_hash: _pass, ...safeUser } = user;

    res.json({
      message: "Login successful!",
      token,
      user: safeUser,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed due to server error" });
  }
};

exports.getMe = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, role, bio, avatar_url, created_at FROM users WHERE id = ?",
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch user profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, avatarUrl } = req.body;
    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: "User not found" });
    const user = rows[0];

    const nextName = name?.trim() || user.name;
    const nextBio = bio !== undefined ? bio : user.bio;
    const nextAvatar = req.file ? `/uploads/${req.file.filename}` : avatarUrl || user.avatar_url;

    await db.execute(
      "UPDATE users SET name = ?, bio = ?, avatar_url = ? WHERE id = ?",
      [nextName, nextBio, nextAvatar, req.user.id]
    );

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: nextName,
        email: user.email,
        role: user.role,
        bio: nextBio,
        avatar_url: nextAvatar,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};
