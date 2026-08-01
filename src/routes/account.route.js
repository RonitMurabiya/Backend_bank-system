const express = require("express");
const router = express.Router();
const authMiddelware = require("../middleware/auth.middleware");
const accountContoller = require("../controllers/account.controller");

// POST /api/accounts/
// -Create a new account
// -Protectd Routes

router.post(
  "/",
  authMiddelware.authMiddelware,
  accountContoller.createAccountController,
);

// GET /api/accounts/
router.get(
  "/",
  authMiddelware.authMiddelware,
  accountContoller.getUserAccountsController,
);

// GET /api/accounts/balance/:accountId
router.get(
  "/balance/:accountId",
  authMiddelware.authMiddelware,
  accountContoller.getBalanceController,
);

module.exports = router;
