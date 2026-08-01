# 🏦 Bank Ledger System Backend

A robust and secure banking backend API built with **Node.js**, **Express**, and **MongoDB/Mongoose**. This project simulates core banking operations, including user authentication, account management, and reliable monetary transfers using double-entry bookkeeping and transactional integrity.

---

## 🚀 Key Features

* **Secure Authentication**: JWT-based login/register with token storage in HTTP-only cookies and token blacklisting on logout.
* **Double-Entry Bookkeeping**: Accurate balance calculation based on ledger logs (`DEBIT`/`CREDIT` entries) instead of storing mutable balances.
* **Atomic Transactions**: Multi-document ACID transactions via MongoDB/Mongoose Sessions to guarantee that transfers either fully succeed or roll back.
* **Idempotency**: Prevents double-charging or duplicate transfers by verifying an `idempotencyKey` for every transaction.
* **Automated Notifications**: Integrates Nodemailer with Gmail OAuth2 to send registration welcomes and real-time transaction updates.

---

## 🛠️ Tech Stack

* **Runtime**: [Node.js](https://nodejs.org/) (JavaScript backend environment)
* **Framework**: [Express.js](https://expressjs.com/) (Web framework)
* **Database**: [MongoDB](https://www.mongodb.com/) (NoSQL Database) with [Mongoose](https://mongoosejs.com/) (ODM)
* **Email Service**: [Nodemailer](https://nodemailer.com/) (SMTP client)
* **Security**: JSON Web Tokens (JWT) & bcrypt (Password hashing)

---

## 📋 Prerequisites

Before setting up the project, make sure you have:
1. **Node.js** installed (v16.x or higher recommended).
2. **MongoDB** installed locally or access to a MongoDB Atlas cluster.
3. A Google Cloud Console project configured with Gmail API credentials if you plan to use OAuth2 for emails.

---

## ⚙️ Setup & Installation

Follow these steps to set up the project on your local machine:

### 1. Clone the Repository
Open your terminal and clone the repository:
```bash
git clone <repository-url>
cd Bank-system
```

### 2. Install Dependencies
Install all the required Node packages:
```bash
npm install
```

### 3. Configure Environment Variables
Create a file named `.env` in the root of the project:
```bash
touch .env
```
Open `.env` and add the following configuration:
```env
# MongoDB Connection String (Replace with your Atlas or Local URL)
MONGO_DB=mongodb+srv://<username>:<password>@cluster.mongodb.net/Bank-System

# JWT Secret Key (Any long, secure random string)
JWT_TOKEN=your-very-long-secret-key-here

# Gmail User Account
EMAIL_USER=your-email@gmail.com

# --- OAuth2 Credentials (If EMAIL_PASS is not provided) ---
CLIENT_ID=your-google-oauth-client-id
CLIENT_SECRET=your-google-oauth-client-secret
REFRESH_TOKEN=your-google-oauth-refresh-token

# --- SMTP Password (Alternative simple email setup) ---
# EMAIL_PASS=your-gmail-app-password
```

> [!TIP]
> If you don't want to set up OAuth2, you can create a Google **App Password** for your account and set the `EMAIL_PASS` environment variable instead. The mailer service will automatically switch from OAuth2 to simple password authentication if `EMAIL_PASS` is detected.

### 4. Run the Development Server
To launch the app with hot-reloading (`nodemon`):
```bash
npm run dev
```

You should see:
```text
server listening at port 5000
Email server is ready to send messages
```

---

## 🔌 API Documentation

### 🔒 Authentication (`/api/auth`)

* **POST** `/register` — Create a new user account.
  * *Request Body*: `{"name": "John Doe", "email": "john@example.com", "password": "securepassword"}`
* **POST** `/login` — Login to your account and receive an HTTP-only cookie.
  * *Request Body*: `{"email": "john@example.com", "password": "securepassword"}`
* **POST** `/logout` — Invalidate the active JWT session (blacklists the token).

### 💳 Accounts (`/api/accounts`)

* **POST** `/` — Create a new banking account for the logged-in user.
* **GET** `/` — Retrieve all accounts belonging to the logged-in user (including status and currency).
* **GET** `/balance/:accountId` — Get the current balance and status of a specific account.

### 💸 Transactions (`/api/transactions`)

* **POST** `/` — Make a transfer from one account to another.
  * *Headers*: Cookie containing valid `token` or Authorization Bearer header.
  * *Request Body*:
    ```json
    {
      "fromAccount": "64c8f...",
      "toAccount": "64c8f...",
      "amount": 250,
      "idempotencyKey": "unique-uuid-for-this-transaction"
    }
    ```
* **POST** `/system/initial-funds/` — (Admin/System Users only) Deposit initial funds into an account.

---

## 💡 Key Architectural Concepts

### 1. Ledger-Based Balance Calculation
Rather than maintaining a single `balance` integer that is constantly updated on the account document (which can lead to race conditions), we use a **double-entry ledger system**. 
To calculate an account's balance, the database aggregates all ledger records associated with the account:
$$\text{Balance} = \sum(\text{CREDITs}) - \sum(\text{DEBITs})$$

### 2. Idempotency Key
If a client sends the same payment request twice (e.g., due to a temporary network issue), the backend intercepts the duplicate `idempotencyKey` and returns the previously processed transaction status instead of initiating a new transfer.

### 3. MongoDB Sessions
To transfer money, the server must write both a credit entry and a debit entry. If one succeeds but the second fails, the bank loses data consistency. By executing both writes within a **MongoDB session transaction**, we guarantee that either both succeed, or all changes roll back to their original state.
