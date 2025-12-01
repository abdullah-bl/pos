---
description: Screen to Device Pairing Workflow
---

# Device Pairing Workflow

This workflow describes how a physical device (e.g., TV, Player) pairs with a Screen entity in the Shasha dashboard.

## Prerequisites
- **Device**: A physical device running the Shasha Player App.
- **Dashboard**: The web interface where users manage screens.
- **Server**: The backend handling the handshake.

## Flow: "Device Displays Code" (Recommended for UX)

This flow minimizes typing on the device (TV remotes are clunky).

1.  **Device Startup & Registration**
    -   **Action**: Device app launches.
    -   **Logic**:
        -   Device checks local storage for a `deviceToken`.
        -   If none, it calls `POST /api/device/register` with device info (OS, model).
        -   Server creates a `Device` document and returns a unique `token`.
        -   Device stores `token`.

2.  **Device Polling / Socket**
    -   **Action**: Device waits to be paired.
    -   **Logic**:
        -   Device displays a **Pairing Code**.
            -   *Simplification*: The Pairing Code can be a short slice of the `token` (e.g., first 6 chars) or a temporary code requested from the server.
            -   Let's use a **Temporary Code** approach for security:
                -   Device requests code: `GET /api/device/code`.
                -   Server generates "123456", maps it to `device._id` in Redis/DB (TTL 15 mins).
                -   Device displays "123456".
        -   Device polls `GET /api/device/status` or listens on WebSocket for "paired" event.

3.  **User Pairs on Dashboard**
    -   **Action**: User logs in, clicks "Add Screen".
    -   **Logic**:
        -   User enters Screen Name (e.g., "Lobby TV").
        -   User enters the **Pairing Code** displayed on the TV (e.g., "123456").
        -   Frontend sends `POST /api/screen` with `{ name, pairingCode: "123456" }`.

4.  **Server Handshake**
    -   **Logic**:
        -   Server looks up the Device associated with code "123456".
        -   If found:
            -   Creates `Screen` document.
            -   Updates `Device` document: set `screenId` to the new `Screen._id`.
            -   (Optional) Updates `Screen` document: save `pairingCode` (or clear it if it was ephemeral).
            -   Returns success.
        -   If not found/expired: Returns error "Invalid Code".

5.  **Completion**
    -   **Action**:
        -   Server triggers "paired" event to Device (via socket or next poll).
        -   Device receives `{ screenId, settings, playlist }`.
        -   Device downloads content and starts playing.
        -   Dashboard shows Screen status as "Online".

## Database Updates (Reference)

-   **`devices` collection**:
    -   `token`: Long-lived secret.
    -   `screenId`: Link to the Screen.
-   **`screens` collection**:
    -   `pairingCode`: Can store the code used for pairing (for reference) or be used as a static identifier.
    -   `status`: Updates to 'online' when device connects.
