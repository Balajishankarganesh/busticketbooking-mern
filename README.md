# 🚌 MERN Bus Booking Platform

A full-stack **Bus Booking Application** built using the **MERN stack**, featuring secure authentication, real-time seat selection, online payments, and admin bus management.

This project demonstrates real-world backend–frontend integration, payment workflows, and role-based access control.

---

## 🚀 Features

### 👤 User Authentication
- JWT-based Login & Registration
- Password hashing using **bcrypt**
- Protected routes with token verification

### 🚌 Bus Management (Admin)
- Admin dashboard to:
  - Add new buses
  - Delete existing buses
- Role-based access control

### 🔍 Bus Search
- Search buses by:
  - Source
  - Destination
  - Travel date

### 💺 Seat Selection
- Interactive visual seat layout
- Prevents double booking

### 💳 Booking & Payments
- Razorpay payment gateway integration
- Secure payment verification
- Booking confirmation after successful payment

### 📧 Email Notifications
- Automatic booking confirmation email
- Implemented using **Nodemailer**

### 🔐 Security
- JWT authentication
- Password encryption
- API route protection
- Environment variable based secrets

---

## 🛠 Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication

### Third-Party Services
- Razorpay (Payments)
- Nodemailer (Emails)
---

## ⚙️ Setup & Installation

### 1️⃣ Prerequisites
- Node.js installed
- MongoDB running locally **OR** MongoDB Atlas URI
- Razorpay Test Account
- Gmail account (for email notifications)

---

### 2️⃣ Environment Variables

Create a `.env` file inside the `server` directory:

```env
MONGO_URI=mongodb://localhost:27017/bus-booking
JWT_SECRET=your_super_secret_key

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password


⚠️ Never commit .env to GitHub

3️⃣ Start Backend Server
cd server
npm install
npm run dev


Backend runs on:
👉 http://localhost:5000

4️⃣ Start Frontend Server
cd client
npm install
npm run dev


Frontend runs on:
👉 http://localhost:5173

🧑‍💼 Admin Access
Steps:

Register a new user via the app

Open MongoDB Compass

Update the user document:

{
  "role": "admin"
}


Login again

Click Dashboard in the navbar

Manual role update is safer than exposing role selection in production.

💳 Payment Testing

Use Razorpay Test Mode

Enter Razorpay test card details

No real money involved

✅ Build & Status

✅ Frontend built successfully

✅ Backend syntax verified

✅ TypeScript & linting issues resolved

✅ API endpoints tested

