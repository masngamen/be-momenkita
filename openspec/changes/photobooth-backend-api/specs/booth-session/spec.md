## ADDED Requirements

### Requirement: Booth sessions can be generated for events
The system SHALL generate unique session codes for booth sessions linked to events.

#### Scenario: Generate session code
- **WHEN** event owner or editor creates a booth session for an event
- **THEN** a unique 10-character alphanumeric session code is generated and stored

#### Scenario: Session code uniqueness
- **WHEN** a new booth session is created
- **THEN** the system ensures the session_code is unique across all booth_sessions

### Requirement: Booth sessions have expiration
The system SHALL support expiration times for booth sessions to control guest access duration.

#### Scenario: Session with expiration
- **WHEN** booth session is created with expires_at timestamp
- **THEN** guests cannot access photos after the expiration time

#### Scenario: Session without expiration
- **WHEN** booth session is created without expires_at
- **THEN** the session does not expire (null = no limit)

### Requirement: Booth sessions have status
The system SHALL track booth session status: active, completed, expired.

#### Scenario: Active session
- **WHEN** booth session is created or in progress
- **THEN** status is set to 'active'

#### Scenario: Session expires automatically
- **WHEN** current time passes booth session expires_at
- **THEN** status automatically becomes 'expired'

### Requirement: Session codes are cryptographically random
The system SHALL generate session codes using cryptographically secure random generation.

#### Scenario: Code randomness
- **WHEN** 100 session codes are generated
- **THEN** each code is unique and unpredictable (no sequential patterns)
