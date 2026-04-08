require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/database");
const User = require("../models/User");

const readArg = (flag) => {
  const index = process.argv.indexOf(flag);
  if (index === -1 || index === process.argv.length - 1) {
    return null;
  }
  return process.argv[index + 1];
};

const name = readArg("--name") || process.env.ADMIN_NAME || "TribalCrafts Admin";
const email = readArg("--email") || process.env.ADMIN_EMAIL;
const password = readArg("--password") || process.env.ADMIN_PASSWORD;
const phone = readArg("--phone") || process.env.ADMIN_PHONE || "";

if (!email || !password) {
  console.error("Usage: npm run seed:admin -- --email admin@example.com --password yourpassword --name \"Admin Name\"");
  console.error("You can also provide ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env.");
  process.exit(1);
}

const seedAdmin = async () => {
  try {
    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      existingUser.name = name || existingUser.name;
      existingUser.phone = phone || existingUser.phone;
      existingUser.role = "admin";
      existingUser.sellerStatus = "approved";

      if (password) {
        existingUser.password = password;
      }

      await existingUser.save();

      console.log(`Updated existing user as admin: ${existingUser.email}`);
    } else {
      const admin = await User.create({
        name,
        email,
        password,
        phone,
        role: "admin",
        sellerStatus: "approved",
      });

      console.log(`Created admin user: ${admin.email}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedAdmin();
