# Personal Finance Management Backend

Backend system built using **Node.js, Express, MySQL, Knex, and JWT** authentication.  
This project allows users to:
- Track income and expenses
- Manage multiple wallets
- Set monthly budgets
- View simple financial reports

---

## 🧱 Tech Stack
- Node.js + Express
- MySQL (with Knex.js)
- JWT for authentication
- bcrypt.js for password hashing

---

## ⚙️ Setup Instructions
### 1. Clone the repo
```bash
git clone https://github.com/shrmax/pfm_backend.git
cd pfm-backend

2.instlal dependencies
npm install

3.Configure environment
PORT=3000
JWT_SECRET=your_secret_here
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=pfm_db


4.Run migrations and seeds
npx knex migrate:latest
npx knex seed:run

5.Start server
npm start
