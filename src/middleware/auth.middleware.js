const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function authMiddelware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1];

  if (!token) {
    res.status(401).json({
      message: "Unauthorized access,Token missing?",
    });
  }

  const isBlacklisted = await tokenBlackListModel.findOne({ token });

  if (!isBlacklisted) {
    return res.status(401).json({
      message: "Unauthorized access, token us invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_TOKEN);
    const user = await userModel.findById(decoded.userID);
    req.user = user;

    return next();
  } catch (error) {
    res.status(401).json({
      message: "Unauthorized access,Token invalid",
    });
  }
}

async function authSystemUserMiddelware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access,Token missing?",
    });
  }

  const isBlacklisted = await tokenBlackListModel.findOne({ token });

  if (!isBlacklisted) {
    return res.status(401).json({
      message: "Unauthorized access, token us invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_TOKEN);
    const user = await userModel.findById(decoded.userID).select("+systemUser");
    if (!user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access, not a system user",
      });
    }

    req.user = user;

    return next();
  } catch (error) {
    res.status(401).json({
      message: "Unauthorized access,Token invalid",
    });
  }
}

module.exports = { authMiddelware, authSystemUserMiddelware };
