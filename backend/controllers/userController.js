const bcrypt = require("bcryptjs");
const db = require("../config/db");

exports.profile = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id,name,email,role,profile_image,created_at FROM users WHERE id=?",
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, password, newPassword } = req.body;
    const [rows] = await db.execute("SELECT * FROM users WHERE id=?", [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: "User not found" });
    const user = rows[0];

    let nextPassword = user.password;
    if (newPassword) {
      if (!password || !(await bcrypt.compare(password, user.password))) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters" });
      }
      nextPassword = await bcrypt.hash(newPassword, 12);
    }

    const nextName = name?.trim() || user.name;
    const nextEmail = email?.trim().toLowerCase() || user.email;
    const image = req.file ? `/uploads/${req.file.filename}` : user.profile_image;

    await db.execute(
      "UPDATE users SET name=?,email=?,password=?,profile_image=? WHERE id=?",
      [nextName, nextEmail, nextPassword, image, req.user.id]
    );
    res.json({ message: "Account updated successfully" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Email is already in use" });
    console.error(err);
    res.status(500).json({ message: "Could not update account" });
  }
};
