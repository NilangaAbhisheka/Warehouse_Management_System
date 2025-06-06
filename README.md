# 📦 Warehouse Management System

A full-stack web application designed to streamline and optimize warehouse operations, specifically for snack product inventory, order processing, and analytics.

---

## 🧰 Technology Stack

### 🔹 Frontend
- [React 18](https://reactjs.org/) with [Vite](https://vitejs.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Tremor](https://www.tremor.so/) (UI components)
- [Chart.js](https://www.chartjs.org/) (data visualization)
- [React Router](https://reactrouter.com/) (client-side routing)
- [Axios](https://axios-http.com/) (API communication)

### 🔹 Backend
- [Node.js](https://nodejs.org/) with [Express](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Jest](https://jestjs.io/) (unit testing)

---

## 🚀 Getting Started

### ✅ Prerequisites
- Node.js (v14+)
- npm or yarn
- MongoDB installed and running

### 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/warehouse-management.git
   cd warehouse-management
  
2. **Install dependencies:**
```
  # Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install

```

3. **Environment Setup:**
- Create a .env file inside the server/ directory
- Add the required variables:
```
MONGODB_URI=your_mongodb_connection_string
PORT=5000

```

4. **Run the development servers:**
```
# From /client directory
npm run dev

# From /server directory
npm run dev

```
5. **Open your browser and navigate to:**
```
#Frontend
http://localhost:5173
```

## 📁 Project Structure
```
warehouse-management/
├── client/                 # React frontend
│   ├── src/                # Frontend source code
│   ├── public/             # Static assets
│   └── tests/              # Frontend tests
├── server/                 # Express backend
│   ├── controllers/        # Route controllers
│   ├── models/             # Mongoose models
│   ├── routes/             # API endpoints
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── tests/              # Backend tests
└── scripts/                # Automation or seed scripts
```

## ✨ Features

- 🔐 Role-based authentication and authorization  
- 📦 Inventory tracking and management  
- 🛒 Order creation and fulfillment  
- 📊 Analytics dashboard with visual reports  
- ✅ Product verification system  
- 🧪 Automated testing for reliability  

---

## 🧪 Testing

This project includes automated tests for both frontend and backend:

- **Frontend:** Vitest  
- **Backend:** Jest  

To run all tests:

```bash
npm run test

```
## 🔒 License
- This project is proprietary and confidential. Unauthorized copying or distribution is prohibited.
