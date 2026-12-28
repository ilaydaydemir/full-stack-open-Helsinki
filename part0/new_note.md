```mermaid
sequenceDiagram
    actor User
    participant B as Browser
    participant S as Server
    User->>B: Enter a note and press Save
    B->>S: POST /exampleapp/new_note (form body)
    Note right of S: Append the note with a timestamp
    S-->>B: 302 Redirect to /exampleapp/notes
    B->>S: GET /exampleapp/notes
    S-->>B: HTML document
    par Fetch stylesheet
        B->>S: GET /exampleapp/main.css
        S-->>B: CSS file
    and Fetch script
        B->>S: GET /exampleapp/main.js
        S-->>B: JavaScript file
    end
    Note over B: Execute main.js
    B->>S: GET /exampleapp/data.json
    S-->>B: JSON array including the new note
    Note over B: Render the notes from JSON using DOM operations
```

The redirect causes a new page load, and the resulting script fetches the updated list of notes.
