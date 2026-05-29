## ADDED Requirements

### Requirement: Users can create events
The system SHALL allow authenticated users to create new events with name, description, location, start_time, end_time, and client_name.

#### Scenario: Successful event creation
- **WHEN** authenticated user submits valid event data
- **THEN** a new event is created with the user as the owner

#### Scenario: Event creation with missing required fields
- **WHEN** user submits event data without name
- **THEN** system returns 400 Bad Request with validation error

### Requirement: Users can assign other users to events
The system SHALL allow event owners to assign users to events with access_type (owner, editor, viewer).

#### Scenario: Owner assigns user to event
- **WHEN** event owner assigns a user with access_type 'editor'
- **THEN** a new record is created in event_users with access_type 'editor'

#### Scenario: Cannot assign user without permission
- **WHEN** user with 'viewer' access tries to assign another user to an event
- **THEN** system returns 403 Forbidden

### Requirement: Event access types enforce permissions
The system SHALL enforce access control based on event access_type: owner (full access), editor (create/edit photos), viewer (read-only).

#### Scenario: Owner has full access
- **WHEN** event owner accesses their event
- **THEN** they can view, edit, delete the event and manage photos

#### Scenario: Editor can manage photos
- **WHEN** user with 'editor' access accesses an event
- **THEN** they can view the event and upload photos but cannot delete the event

#### Scenario: Viewer has read-only access
- **WHEN** user with 'viewer' access accesses an event
- **THEN** they can only view the event details and photos

### Requirement: Events have status workflow
The system SHALL support event statuses: scheduled, ongoing, completed, cancelled.

#### Scenario: Event status transitions
- **WHEN** event owner changes status from 'scheduled' to 'ongoing'
- **THEN** the event status is updated accordingly

### Requirement: Users can list events they have access to
The system SHALL return only events where the user has explicit access via event_users or is the creator.

#### Scenario: List accessible events
- **WHEN** authenticated user requests their events
- **THEN** system returns all events where user has event_users record or created_by matches user_id
