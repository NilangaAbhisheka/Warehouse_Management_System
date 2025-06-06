# Warehouse Management System

This is a full-stack web application designed to streamline warehouse operations for snack product management.

## Technology Stack

- **Frontend**: 
  - React 18 with Vite
  - TypeScript
  - TailwindCSS
  - Tremor for UI components
  - Chart.js for analytics
  - React Router for navigation
  - Axios for API calls

- **Backend**: 
  - Node.js with Express
  - MongoDB
  - Jest for testing

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm or yarn
- MongoDB

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   # Install root dependencies
   npm install

   # Install client dependencies
   cd client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. Set up environment variables:
   - Create `.env` file in the server directory
   - Configure MongoDB connection string and other required environment variables

4. Start the development servers:
   ```bash
   # Start client (from client directory)
   npm run dev

   # Start server (from server directory)
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173` (Vite's default port)

## Project Structure

```
warehouse-management/
├── client/                 # Frontend React application
│   ├── src/               # Source files
│   ├── public/            # Static assets
│   └── tests/             # Frontend tests
├── server/                # Backend Express application
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Utility functions
│   └── tests/            # Backend tests
└── scripts/              # Utility scripts
```

## Features

- Role-based authentication and authorization
- Inventory management
- Order processing
- Analytics and reporting
- Product verification system
- Automated testing suite

## Testing

The project includes comprehensive testing:

- Frontend tests using Vitest
- Backend tests using Jest
- Run all tests using:
  ```bash
  npm run test
  ```

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Run tests to ensure everything works
4. Submit a pull request

## License

This project is proprietary and confidential.

