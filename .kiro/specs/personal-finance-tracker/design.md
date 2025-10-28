# Design Document

## Overview

The Personal Finance Tracker is a React-based web application built with TypeScript and styled with Tailwind CSS. The application provides a comprehensive solution for managing personal finances across two geographic locations (Israel and Malawi), featuring authentication, expense tracking, savings management, loan monitoring, and a centralized dashboard.

## Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS for utility-first responsive design
- **State Management**: React Context API with useReducer for global state
- **Routing**: React Router v6 for client-side navigation
- **Data Persistence**: Local Storage for client-side data persistence
- **Form Management**: React Hook Form with Zod validation

### Application Structure
```
src/
├── components/           # Reusable UI components
├── pages/               # Page-level components
├── contexts/            # React Context providers
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── constants/           # Application constants
└── styles/              # Global styles and Tailwind config
```

## Components and Interfaces

### Core Components

#### Authentication Components
- **LoginForm**: Handles user authentication with email/password
- **ProtectedRoute**: Wrapper component for authenticated routes
- **AuthProvider**: Context provider for authentication state

#### Financial Record Components
- **ExpenseForm**: Form for adding bills, utilities, and purchases
- **SavingsForm**: Form for adding savings and emergency funds
- **LoanForm**: Form for adding and managing loans/debts
- **RequestForm**: Form for tracking family/friend requests
- **RecordList**: Generic component for displaying financial records
- **RecordCard**: Individual record display component

#### Dashboard Components
- **Dashboard**: Main dashboard layout
- **SummaryCards**: Financial summary display cards
- **ChartContainer**: Wrapper for financial charts
- **RecentActivity**: Recent transactions display
- **CountryFilter**: Geographic category filter component

#### UI Components
- **Button**: Reusable button component with variants
- **Input**: Form input component with validation
- **Select**: Dropdown selection component
- **Modal**: Modal dialog component
- **Card**: Generic card container component
- **Layout**: Main application layout wrapper

### Data Models

#### User Interface
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}
```

#### Financial Record Interfaces
```typescript
interface BaseFinancialRecord {
  id: string;
  amount: number;
  description: string;
  country: 'Israel' | 'Malawi';
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface Expense extends BaseFinancialRecord {
  type: 'bill' | 'utility' | 'purchase';
  category: string;
}

interface Savings extends BaseFinancialRecord {
  type: 'savings' | 'emergency';
  accountType: string;
}

interface Loan extends BaseFinancialRecord {
  creditor: string;
  interestRate: number;
  dueDate: Date;
  currentBalance: number;
  originalAmount: number;
}

interface FamilyRequest extends BaseFinancialRecord {
  requesterName: string;
  purpose: string;
  status: 'pending' | 'fulfilled';
}
```

#### Application State Interface
```typescript
interface AppState {
  user: User | null;
  expenses: Expense[];
  savings: Savings[];
  loans: Loan[];
  familyRequests: FamilyRequest[];
  selectedCountry: 'Israel' | 'Malawi' | 'All';
  dateRange: {
    start: Date;
    end: Date;
  };
}
```

## Data Flow and State Management

### Context Structure
- **AuthContext**: Manages user authentication state and methods
- **FinanceContext**: Manages all financial data and operations
- **UIContext**: Manages UI state (modals, filters, etc.)

### Data Operations
- **CRUD Operations**: Create, Read, Update, Delete for all financial records
- **Filtering**: By country, date range, and record type
- **Calculations**: Totals, averages, and financial summaries
- **Data Persistence**: Automatic saving to localStorage on state changes

## User Interface Design

### Design System
- **Color Palette**: 
  - Primary: Blue tones for trust and stability
  - Secondary: Green for positive financial indicators
  - Warning: Orange/Yellow for alerts
  - Danger: Red for debts and negative indicators
- **Typography**: Clean, readable fonts with proper hierarchy
- **Spacing**: Consistent spacing using Tailwind's spacing scale
- **Responsive Design**: Mobile-first approach with breakpoints

### Page Layouts

#### Login Page
- Centered login form with email/password fields
- Clean, minimal design with branding
- Form validation and error messaging

#### Dashboard Page
- Header with user info and logout
- Summary cards showing key financial metrics
- Charts and graphs for visual data representation
- Recent activity feed
- Quick action buttons for adding records

#### Financial Management Pages
- Consistent layout with navigation sidebar
- Form sections for adding new records
- Filterable and sortable record lists
- Country-specific views and totals

### Navigation Structure
```
├── Dashboard (/)
├── Expenses (/expenses)
│   ├── Bills & Utilities
│   └── Purchases
├── Savings (/savings)
│   ├── Savings Accounts
│   └── Emergency Funds
├── Loans (/loans)
└── Family Requests (/requests)
```

## Error Handling

### Client-Side Error Handling
- **Form Validation**: Real-time validation using Zod schemas
- **Error Boundaries**: React Error Boundaries for component-level errors
- **User Feedback**: Toast notifications for success/error messages
- **Fallback UI**: Graceful degradation for failed components

### Data Validation
- **Input Sanitization**: Clean and validate all user inputs
- **Type Safety**: TypeScript for compile-time type checking
- **Schema Validation**: Zod schemas for runtime validation
- **Business Logic Validation**: Custom validation for financial rules

## Testing Strategy

### Unit Testing
- **Component Testing**: Test individual React components
- **Hook Testing**: Test custom React hooks
- **Utility Testing**: Test utility functions and calculations
- **Validation Testing**: Test form validation logic

### Integration Testing
- **Context Testing**: Test context providers and state management
- **Form Integration**: Test complete form submission flows
- **Navigation Testing**: Test routing and navigation flows

### End-to-End Testing
- **User Workflows**: Test complete user journeys
- **Cross-Browser Testing**: Ensure compatibility across browsers
- **Responsive Testing**: Test on various device sizes

### Testing Tools
- **Jest**: Unit and integration testing framework
- **React Testing Library**: Component testing utilities
- **Cypress**: End-to-end testing framework

## Performance Considerations

### Optimization Strategies
- **Code Splitting**: Lazy loading of route components
- **Memoization**: React.memo and useMemo for expensive calculations
- **Virtual Scrolling**: For large lists of financial records
- **Image Optimization**: Optimized images and icons
- **Bundle Analysis**: Regular bundle size monitoring

### Data Management
- **Efficient Filtering**: Optimized filtering algorithms
- **Pagination**: For large datasets
- **Caching**: Strategic caching of calculated values
- **Local Storage Optimization**: Efficient data serialization

## Security Considerations

### Client-Side Security
- **Input Validation**: Comprehensive input sanitization
- **XSS Prevention**: Proper data escaping and sanitization
- **Secure Storage**: Encrypted local storage for sensitive data
- **Session Management**: Secure session handling

### Data Protection
- **Sensitive Data**: Minimal storage of sensitive information
- **Data Encryption**: Client-side encryption for stored data
- **Privacy**: No unnecessary data collection or tracking