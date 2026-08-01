const express = require("express");
const router = express.Router();
const authMiddelware = require("../middleware/auth.middleware");
const transactionController = require("../controllers/transaction.controller");

// POST /api/transactions/
router.post(
  "/",
  authMiddelware.authMiddelware,
  transactionController.createTransaction,
);

// POST /api/transactions/system/initial-funds/
router.post(
  "/system/initial-funds/",
  authMiddelware.authSystemUserMiddelware,
  transactionController.createSystemUserTransaction,
);

module.exports = router;
