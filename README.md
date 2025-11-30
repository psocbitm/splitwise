# Splitwise Pro

A full-stack expense splitting application built with the MERN stack, featuring group management, transaction tracking, and intelligent debt simplification algorithms.

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication with HTTP-only cookies
- **Group Management**: Create groups, add/remove members, manage permissions
- **Expense Tracking**: Record expenses and settlements with flexible split options
- **Smart Debt Simplification**:
  - **Pairwise Netting**: Reduces opposite-direction debts between user pairs
  - **Circular Debt Elimination**: Minimizes total transactions using greedy algorithm
- **Real-time Balance Calculation**: Automatic balance updates after every transaction
- **Transaction History**: View, edit, and export transaction data (CSV/JSON)
- **Responsive UI**: Modern dark-themed interface with Tailwind CSS

## 🛠️ Tech Stack

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js 5
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcryptjs
- **Validation**: Joi
- **Security**: Helmet, CORS, cookie-parser

### Frontend

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **State Management**: Redux Toolkit
- **Routing**: React Router 7
- **Forms**: React Hook Form + Zod
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios

## 📋 Prerequisites

Before installation, ensure you have:

- **Node.js**: v18+ (v20+ recommended)
- **MongoDB**: v6+ running locally or cloud instance (MongoDB Atlas)
- **Package Manager**: npm, yarn, or pnpm

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd assignment
```

### 2. Backend Setup

```bash
cd backend
```

#### Install Dependencies

```bash
npm install
# or
pnpm install
# or
yarn install
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://127.0.0.1:27017/splitwise-pro
# For MongoDB Atlas: mongodb+srv://<username>:<password>@cluster.mongodb.net/splitwise-pro

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters-long-change-this-in-production
JWT_EXPIRES_IN=7d

# Cookie Configuration (optional)
COOKIE_SECRET=optional-signed-cookie-secret-for-production

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173
```

**⚠️ Security Note**: Change `JWT_SECRET` to a strong random string in production!

### 3. Frontend Setup

```bash
cd ../frontend
```

#### Install Dependencies

```bash
npm install
# or
pnpm install
# or
yarn install
```

#### Configure API URL (Optional)

If your backend runs on a different port, update `frontend/src/lib/apiClient.ts`:

```typescript
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
```

Or create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## 🚀 Running the Application

### Development Mode

#### Terminal 1 - Backend

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:5000` with auto-reload enabled.

#### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (default Vite port).

### Access the Application

Open your browser and navigate to:

```
http://localhost:5173
```

## 📦 Production Build

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

Or deploy the `dist` folder to any static hosting service (Vercel, Netlify, etc.).

## 🗄️ Database Setup

### Local MongoDB

1. **Install MongoDB**: Follow [official installation guide](https://docs.mongodb.com/manual/installation/)

2. **Start MongoDB**:

   ```bash
   mongod
   ```

3. **Verify Connection**:
   ```bash
   mongosh
   ```

### MongoDB Atlas (Cloud)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get your connection string
3. Update `MONGO_URI` in `.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/splitwise-pro?retryWrites=true&w=majority
   ```

## 🧪 API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/me` - Get current user

### Groups

- `GET /api/v1/groups` - Get all user groups
- `POST /api/v1/groups` - Create new group
- `GET /api/v1/groups/:id` - Get group details
- `PATCH /api/v1/groups/:id` - Update group (name, simplifyDebts)
- `DELETE /api/v1/groups/:id` - Delete group
- `POST /api/v1/groups/:id/members` - Add members
- `DELETE /api/v1/groups/:id/members/:memberId` - Remove member
- `POST /api/v1/groups/:id/leave` - Leave group

### Transactions

- `GET /api/v1/groups/:id/transactions` - Get transactions (paginated)
- `POST /api/v1/groups/:id/transactions` - Create transaction
- `GET /api/v1/groups/:id/transactions/:txId` - Get transaction details
- `PATCH /api/v1/groups/:id/transactions/:txId` - Update transaction
- `DELETE /api/v1/groups/:id/transactions/:txId` - Soft delete transaction
- `GET /api/v1/groups/:id/transactions/balances` - Get group balances

### Users

- `GET /api/v1/users/search?q=<query>` - Search users by name/email

## 📝 Usage Guide

### Creating Your First Group

1. **Register/Login** to your account
2. Navigate to **Groups** page
3. Click **"Create Group"**
4. Enter group name and optionally add members
5. Choose debt simplification mode:
   - ✅ **Simplified** (recommended): Minimizes transactions
   - ❌ **Unsimplified**: Shows all pairwise debts

### Adding an Expense

1. Open a group
2. Click **"Add Expense"**
3. Fill in details:
   - Description (e.g., "Dinner at restaurant")
   - Amount
   - Who paid
   - Split type (Equal or Custom)
   - Select members to split between

### Recording a Settlement

1. Go to **Balances** tab
2. Find the debt you want to settle
3. Click **"Settle up"**
4. Enter settlement amount (partial or full)
5. Confirm

### Viewing Balances

- **Dashboard**: See all your balances across groups
- **Group Balances**: View balances within a specific group
- **Toggle Simplification**: Preview simplified vs. unsimplified balances in group settings

## 🔒 Security Features

- HTTP-only cookies for JWT storage (prevents XSS)
- bcryptjs password hashing (12 rounds)
- Helmet.js security headers
- CORS configuration
- Input validation with Joi
- MongoDB injection protection with Mongoose

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check if MongoDB is running
mongosh

# Check if port 5000 is available
lsof -i :5000
```

### Frontend can't connect to backend

- Verify backend is running on port 5000
- Check CORS settings in `backend/src/app.js`
- Ensure `CLIENT_URL` in backend `.env` matches frontend URL

### "JWT malformed" error

- Clear browser cookies
- Re-login to get a fresh JWT token

### Database connection failed

- Verify MongoDB is running
- Check `MONGO_URI` in `.env`
- For Atlas: Whitelist your IP address in MongoDB Atlas dashboard

## 📁 Project Structure

```
assignment/
├── backend/
│   ├── src/
│   │   ├── api/v1/
│   │   │   ├── controllers/
│   │   │   ├── routes/
│   │   │   └── services/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── libs/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── errors/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
│
└── README.md
```
