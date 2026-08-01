const cookieParser = require("cookie-parser");
const userModel = require("../models/user.model");
const tokenBlackListModel = require("../models/blackList.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");

async function userRegister(req, res) {
  const { email, name, password } = req.body;

  const isExisted = await userModel.findOne({
    email: email,
  });

  if (isExisted) {
    return res.status(422).json({
      message: "user already create with email.",
      status: "failed",
    });
  }

  const user = await userModel.create({
    email,
    name,
    password,
  });

  const token = jwt.sign({ userID: user._id }, process.env.JWT_TOKEN, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  res.status(200).json({
    message: "user Register successful",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });

  try {
    await emailService.sendRegistrationEmail(user.email, user.name);
  } catch (emailError) {
    console.error("Failed to send registration email:", emailError.message);
  }
}

async function userLogin(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    return res.status(402).json({
      message: "Email or Password is Invalid",
    });
  }

  const isValidPassword = await user.comparePassword(password);

  if (!isValidPassword) {
    return res.status(402).json({
      message: "Email or Password is Invalid",
    });
  }

  const token = jwt.sign({ userID: user._id }, process.env.JWT_TOKEN, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  res.status(200).json({
    message: "user login successful",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });
}

async function userLogout(req, res) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(200).json({
      message: "User logged out successfully",
    });
  }

  await tokenBlackListModel.create({
    token: token,
  });

  res.clearCookie("token");

  res.status(200).json({
    message: "User logged out successfully",
  });
}

module.exports = { userRegister, userLogin, userLogout };
