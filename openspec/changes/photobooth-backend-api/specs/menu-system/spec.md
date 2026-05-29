## ADDED Requirements

### Requirement: Menus are permission-driven
The system SHALL drive sidebar menu visibility based on user permissions.

#### Scenario: Menu visibility based on permission
- **WHEN** user has the permission specified in menus.permissions_id
- **THEN** the menu item is visible in the sidebar

#### Scenario: Menu hidden without permission
- **WHEN** user does not have the permission specified in menus.permissions_id
- **THEN** the menu item is hidden from the sidebar

### Requirement: Sub-menus are permission-driven
The system SHALL drive sub-menu item visibility based on user permissions.

#### Scenario: Sub-menu visibility based on permission
- **WHEN** user has the permission specified in sub_menus.permissions_id
- **THEN** the sub-menu item is visible

#### Scenario: Sub-menu hidden without permission
- **WHEN** user does not have the permission specified in sub_menus.permissions_id
- **THEN** the sub-menu item is hidden

### Requirement: Menus are sorted by sort_order
The system SHALL return menu items ordered by sort_order ascending.

#### Scenario: Menu ordering
- **WHEN** sidebar menu is requested
- **THEN** main menus are sorted by sort_order, and sub-menus within each menu are also sorted

### Requirement: is_visible flag controls menu visibility
The system SHALL respect the is_visible flag on menus and sub_menus.

#### Scenario: Hidden menu not shown
- **WHEN** a menu has is_visible = false
- **THEN** it is never shown in the sidebar, regardless of permissions

### Requirement: Users can retrieve their accessible menus
The system SHALL return only menus and sub-menus that the user has permission to access.

#### Scenario: Get user accessible menus
- **WHEN** authenticated user requests their accessible menus
- **THEN** system returns menus and sub_menus filtered by user's permissions and is_visible = true
