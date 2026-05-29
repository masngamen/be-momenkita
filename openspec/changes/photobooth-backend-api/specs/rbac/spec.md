## ADDED Requirements

### Requirement: System has default roles
The system SHALL have three default roles: super_admin, event_manager, and photographer.

#### Scenario: Default roles exist on system initialization
- **WHEN** the system is first initialized
- **THEN** three roles exist: super_admin, event_manager, photographer

### Requirement: Roles can have permissions assigned
The system SHALL allow assigning permissions to roles via the role_permissions junction table.

#### Scenario: Assign permission to role
- **WHEN** admin assigns a permission to a role
- **THEN** a new record is created in role_permissions linking the role and permission

### Requirement: Users can have roles assigned
The system SHALL allow assigning roles to users via the user_roles junction table.

#### Scenario: Assign role to user
- **WHEN** admin assigns a role to a user
- **THEN** a new record is created in user_roles linking the user and role

### Requirement: Permission names follow colon-separated pattern
The system SHALL use colon-separated naming for permissions in format 'resource:action'.

#### Scenario: Permission naming convention
- **WHEN** a permission is created
- **THEN** its name follows the pattern 'resource:action' (e.g., 'menu:dashboard', 'photo:upload')

### Requirement: RBAC middleware validates permissions
The system SHALL validate user permissions via middleware before allowing access to protected routes.

#### Scenario: Access granted with valid permission
- **WHEN** a user with the required permission accesses a protected endpoint
- **THEN** the request is allowed to proceed

#### Scenario: Access denied without permission
- **WHEN** a user without the required permission accesses a protected endpoint
- **THEN** the system returns 403 Forbidden with message "Insufficient permissions"

### Requirement: Users can have multiple roles
The system SHALL allow a user to have multiple roles assigned simultaneously.

#### Scenario: User with multiple roles
- **WHEN** a user is assigned both event_manager and photographer roles
- **THEN** the user has all permissions from both roles
