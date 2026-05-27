import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please fill a valid email address"],
    },
    password: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "moderator", "admin"],
      default: "user",
      required: true,
    },
    skills: [
      {
        type: String,
        default: [],
      },
    ],
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.generateToken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
      email: this.email,
    },
    process.env.JWT_SECRET,
  );
};

userSchema.methods.matchPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

import { mockUserDb } from "../lib/mockDb.js";

const MongooseUser = mongoose.model("User", userSchema);

export const User = new Proxy(MongooseUser, {
  get(target, prop) {
    if (global.useMockDb) {
      return mockUserDb[prop];
    }
    return target[prop];
  }
});

