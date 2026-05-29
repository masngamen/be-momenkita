## ADDED Requirements

### Requirement: Photos can be accessed via session code without authentication
The system SHALL allow guests to view and download photos using only a valid session code, without requiring login.

#### Scenario: Access photos with valid session code
- **WHEN** guest requests photos using a valid session_code
- **THEN** system returns all non-deleted photos for that booth session

#### Scenario: Access with expired session
- **WHEN** guest requests photos for an expired booth session
- **THEN** system returns 410 Gone with message "Session has expired"

#### Scenario: Access with invalid session code
- **WHEN** guest requests photos with an invalid session_code
- **THEN** system returns 404 Not Found

### Requirement: Photos can be downloaded directly
The system SHALL provide a direct download link for each photo that redirects to Google Drive download URL.

#### Scenario: Get download link
- **WHEN** guest requests photo download link
- **THEN** system returns gdrive_download_link from the photo record

### Requirement: Session code access respects expiration
The system SHALL deny photo access when the booth session has expired.

#### Scenario: Expired session blocks access
- **WHEN** current time is after booth_sessions.expires_at
- **THEN** photo access is denied with appropriate error
