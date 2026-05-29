## ADDED Requirements

### Requirement: Roles listing supports pagination
The system SHALL support offset pagination for listing all configured roles.

#### Scenario: List roles with page and limit
- **WHEN** client requests roles with page 1 and limit 2
- **THEN** system returns the first 2 roles and pagination metadata containing total count

### Requirement: Permissions listing supports pagination
The system SHALL support offset pagination for listing all configured permissions.

#### Scenario: List permissions with page and limit
- **WHEN** client requests permissions with page 1 and limit 5
- **THEN** system returns the first 5 permissions and pagination metadata containing total count
