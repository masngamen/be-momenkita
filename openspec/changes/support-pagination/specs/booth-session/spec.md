## ADDED Requirements

### Requirement: Booth sessions listing supports pagination
The system SHALL support offset pagination for listing booth sessions linked to a specific event.

#### Scenario: List booth sessions with page and limit
- **WHEN** client requests booth sessions for an event with page 1 and limit 5
- **THEN** system returns the first 5 booth sessions and pagination metadata containing total count
