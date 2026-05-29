## ADDED Requirements

### Requirement: Events listing supports pagination
The system SHALL support offset pagination for listing all accessible events for the authenticated user.

#### Scenario: List events with page and limit
- **WHEN** client requests events with page 1 and limit 10
- **THEN** system returns the first 10 events matching the user's access list and pagination metadata containing total count

### Requirement: Event users listing supports pagination
The system SHALL support offset pagination for listing users assigned to an event.

#### Scenario: List event users with page and limit
- **WHEN** client requests users assigned to an event with page 1 and limit 5
- **THEN** system returns the first 5 assigned users and pagination metadata containing total count
