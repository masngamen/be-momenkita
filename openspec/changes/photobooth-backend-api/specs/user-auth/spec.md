## ADDED Requirements

### Requirement: User can register with email and password
The system SHALL allow users to register by providing a unique email, username, and password. The password SHALL be hashed using bcrypt before storage.

#### Scenario: Successful registration
- **WHEN** user submits valid email, username, and password (min 8 characters)
- **THEN** system creates a new user record, hashes the password, and returns user data without the password hash

#### Scenario: Registration with duplicate email
- **WHEN** user submits an email that already exists
- **THEN** system returns a 409 Conflict error with message "Email already registered"

### Requirement: User can login with email and password
The system SHALL allow registered users to login with their email and password, returning JWT tokens upon successful authentication.

#### Scenario: Successful login
- **WHEN** user submits valid email and password
- **THEN** system returns an access token (15 min expiry) and a refresh token (7 day expiry)

#### Scenario: Login with invalid credentials
- **WHEN** user submits valid email but wrong password
- **THEN** system returns a 401 Unauthorized error with message "Invalid credentials"

#### Scenario: Login with non-existent email
- **WHEN** user submits an email that does not exist
- **THEN** system returns a 401 Unauthorized error with message "Invalid credentials"

### Requirement: User can refresh access token
The system SHALL allow users to refresh their access token using a valid refresh token.

#### Scenario: Successful token refresh
- **WHEN** user submits a valid refresh token
- **THEN** system returns a new access token and invalidates the old refresh token

#### Scenario: Refresh with expired token
- **WHEN** user submits an expired refresh token
- **THEN** system returns a 401 Unauthorized error with message "Refresh token expired"

### Requirement: User can logout
The system SHALL allow users to logout, invalidating their refresh token.

#### Scenario: Successful logout
- **WHEN** authenticated user calls the logout endpoint
- **THEN** system removes the refresh token from the database and returns 200 OK

### Requirement: Password hashing
The system SHALL hash passwords using bcrypt with a salt rounds of 12.

#### Scenario: Password storage security
- **WHEN** a user registers or changes their password
- **THEN** the password is hashed with bcrypt (cost factor 12) and the plain password is never stored
