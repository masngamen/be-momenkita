## ADDED Requirements

### Requirement: Photos can be uploaded to Google Drive
The system SHALL upload photo files to Google Drive and store the returned file ID, view link, and download link in the database.

#### Scenario: Successful photo upload
- **WHEN** authenticated user uploads a photo file to a booth session
- **THEN** the photo is uploaded to Google Drive and metadata (gdrive_file_id, gdrive_view_link, gdrive_download_link) is stored in photos table

#### Scenario: Upload without permission
- **WHEN** user without 'photo:upload' permission tries to upload a photo
- **THEN** system returns 403 Forbidden

### Requirement: Photos are linked to booth sessions
The system SHALL associate each photo with exactly one booth session.

#### Scenario: Photo linked to session
- **WHEN** a photo is uploaded
- **THEN** it is linked to a valid booth_sessions_id

### Requirement: Photos support soft delete
The system SHALL support soft deleting photos by setting deleted_at timestamp, allowing recovery.

#### Scenario: Soft delete photo
- **WHEN** authorized user deletes a photo
- **THEN** deleted_at is set to current timestamp and photo is excluded from normal queries

#### Scenario: Recover soft-deleted photo
- **WHEN** admin restores a soft-deleted photo
- **THEN** deleted_at is set to NULL and photo becomes visible again

### Requirement: Photos store metadata
The system SHALL store file_size_bytes and mime_type for each photo.

#### Scenario: Metadata storage
- **WHEN** photo is uploaded
- **THEN** file_size_bytes and mime_type are extracted and stored

### Requirement: Photos can be listed by booth session
The system SHALL allow listing all photos for a given booth session, excluding soft-deleted photos.

#### Scenario: List photos for session
- **WHEN** user requests photos for a booth session
- **THEN** system returns all photos where booth_sessions_id matches and deleted_at IS NULL
