## ADDED Requirements

### Requirement: Photos listing supports pagination
The system SHALL support offset pagination for listing active (non-deleted) photos associated with a booth session.

#### Scenario: List photos with page and limit
- **WHEN** client requests photos for a session with page 1 and limit 10
- **THEN** system returns the first 10 photos and pagination metadata containing total count

### Requirement: Public photos listing supports pagination
The system SHALL support offset pagination for public guest photo list requests.

#### Scenario: Public list photos with page and limit
- **WHEN** guest requests photos via session code with page 1 and limit 5
- **THEN** system returns the first 5 photos and pagination metadata containing total count
