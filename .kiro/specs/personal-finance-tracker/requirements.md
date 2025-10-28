# Requirements Document

## Introduction

A personal finance tracking application designed for users managing finances across multiple countries (Israel and Malawi). The system enables comprehensive financial management including expenses, savings, loans, family requests, and provides a centralized dashboard for financial overview.

## Glossary

- **Finance_Tracker_System**: The web-based personal finance management application
- **User**: The authenticated person using the system to track their finances
- **Geographic_Category**: Classification of financial records by country (Israel or Malawi)
- **Financial_Record**: Any monetary transaction or amount tracked in the system
- **Dashboard**: The main overview interface displaying financial summaries and insights
- **Authentication_System**: The login/logout mechanism for user access control

## Requirements

### Requirement 1

**User Story:** As a user, I want to securely access my financial data, so that my personal financial information remains protected.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide a login interface with email and password fields
2. WHEN a user enters valid credentials, THE Finance_Tracker_System SHALL authenticate the user and grant access to the application
3. WHEN a user enters invalid credentials, THE Finance_Tracker_System SHALL display an error message and deny access
4. THE Finance_Tracker_System SHALL maintain user session state throughout the application usage
5. THE Finance_Tracker_System SHALL provide a logout mechanism that terminates the user session

### Requirement 2

**User Story:** As a user, I want to track my house bills and utilities by country, so that I can monitor my living expenses in both Israel and Malawi.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add house bills and utilities
2. WHEN adding a bill, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify bill amount, description, and date
4. THE Finance_Tracker_System SHALL store and display bills categorized by Geographic_Category
5. THE Finance_Tracker_System SHALL allow users to edit and delete existing bill records

### Requirement 3

**User Story:** As a user, I want to track my purchases by country, so that I can understand my spending patterns in different locations.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add purchase records
2. WHEN adding a purchase, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify purchase amount, description, category, and date
4. THE Finance_Tracker_System SHALL store and display purchases categorized by Geographic_Category
5. THE Finance_Tracker_System SHALL allow users to edit and delete existing purchase records

### Requirement 4

**User Story:** As a user, I want to track my loans and debts by country, so that I can manage my financial obligations across different locations.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add loan and debt records
2. WHEN adding a loan or debt, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify loan amount, creditor, interest rate, due date, and current balance
4. THE Finance_Tracker_System SHALL store and display loans categorized by Geographic_Category
5. THE Finance_Tracker_System SHALL allow users to update loan balances and payment history

### Requirement 5

**User Story:** As a user, I want to track my savings by country, so that I can monitor my financial growth in different locations.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add savings records
2. WHEN adding savings, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify savings amount, account type, and date
4. THE Finance_Tracker_System SHALL store and display savings categorized by Geographic_Category
5. THE Finance_Tracker_System SHALL calculate and display total savings per Geographic_Category

### Requirement 6

**User Story:** As a user, I want to track my emergency funds by country, so that I can ensure adequate financial security in both locations.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add emergency fund records
2. WHEN adding emergency funds, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify emergency fund amount, source, and date
4. THE Finance_Tracker_System SHALL store and display emergency funds categorized by Geographic_Category
5. THE Finance_Tracker_System SHALL calculate and display total emergency funds per Geographic_Category

### Requirement 7

**User Story:** As a user, I want to track money requested by family and friends by country, so that I can manage my social financial obligations.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide an interface to add family and friend request records
2. WHEN adding a request, THE Finance_Tracker_System SHALL require the user to specify the Geographic_Category as either Israel or Malawi
3. THE Finance_Tracker_System SHALL allow users to specify request amount, requester name, purpose, and date
4. THE Finance_Tracker_System SHALL allow users to mark requests as fulfilled or pending
5. THE Finance_Tracker_System SHALL store and display requests categorized by Geographic_Category

### Requirement 8

**User Story:** As a user, I want to view a comprehensive dashboard of my financial data, so that I can quickly understand my overall financial situation.

#### Acceptance Criteria

1. THE Finance_Tracker_System SHALL provide a dashboard interface displaying financial summaries
2. THE Finance_Tracker_System SHALL display total expenses, savings, loans, and requests by Geographic_Category
3. THE Finance_Tracker_System SHALL show recent financial activities across all categories
4. THE Finance_Tracker_System SHALL provide visual charts and graphs for financial data representation
5. THE Finance_Tracker_System SHALL allow users to filter dashboard data by date ranges and Geographic_Category