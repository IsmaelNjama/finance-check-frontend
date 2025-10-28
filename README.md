# Personal Finance Tracker

A comprehensive personal finance management application for tracking expenses, savings, loans, and family requests across multiple countries (Israel and Malawi).

## Features

- **Multi-country Finance Tracking**: Manage finances across Israel and Malawi
- **Expense Management**: Track bills, utilities, and purchases
- **Savings Tracking**: Monitor savings and emergency funds
- **Loan Management**: Track loans and debts with payment history
- **Family Requests**: Manage money requests from family and friends
- **Dashboard**: Comprehensive overview with charts and summaries

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Routing**: React Router v6
- **Forms**: React Hook Form with Zod validation
- **Data Persistence**: Local Storage

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page-level components
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── constants/          # Application constants
└── styles/             # Global styles
```

## Development

This project follows a component-based architecture with TypeScript for type safety and Tailwind CSS for styling. State management is handled through React Context API with local storage for data persistence.