============================================================
                    SCUM GPS - README
============================================================

A real-time external GPS/map system for SCUM using
WhalleyBot RCON access.

FEATURES
------------------------------------------------------------

✔ Live player tracking
✔ Smooth realtime movement
✔ Zoomable interactive map
✔ Sector grid labels
✔ Follow-player mode
✔ Fullscreen mode
✔ Heading arrow navigation
✔ Route guidance
✔ Custom markers
✔ Saved markers
✔ One-click EXE launch


============================================================
                        INSTALLATION
============================================================


STEP 1 - DOWNLOAD
------------------------------------------------------------

• Download:
  
  SCUM-GPS.zip

• Extract the ZIP anywhere you want.

  Example:

  Desktop\SCUM-GPS


STEP 2 - START SCUM GPS
------------------------------------------------------------

• Double-click:

  SCUM-GPS.exe

• On first launch, the setup window will appear.



============================================================
                    FIRST-TIME SETUP
============================================================

You will need:

• SCUM Server Address
• RCON Port
• WhalleyBot Config Token
• Steam ID



============================================================
            FINDING YOUR WHALLEYBOT TOKEN
============================================================

Inside WhalleyBot:

• Open the LEFT SIDEBAR

• Click:

  Main Settings

• Find the:

  Configuration

  section

• Copy the:

  TOKEN

  value

NOTE:
------------------------------------------------------------

You can also click the:

  ?

button beside the token field inside SCUM GPS
for a visual guide.



============================================================
                  FINDING YOUR STEAM ID
============================================================

EASY METHOD
------------------------------------------------------------

• Open:

  https://steamid.io/

• Paste your Steam profile URL

• Copy your:

  SteamID64

EXAMPLE:
------------------------------------------------------------

  76561198000000000



============================================================
                    SERVER ADDRESS
============================================================

Usually this is:

  127.0.0.1

for locally hosted servers.

If connecting remotely, use the SAME address you use
inside the SCUM launcher/server browser.



============================================================
                       RCON PORT
============================================================

Usually this is Game Port+2
Examples:

  7779->7781
  7777->7779
  etc etc
  
unless changed by your server configuration.



============================================================
                        HOW TO USE
============================================================


MOVE AROUND THE MAP
------------------------------------------------------------

• LEFT CLICK + DRAG


ZOOM
------------------------------------------------------------

• Mouse Wheel

OR

• Use the:

  +  and  -  buttons


FOLLOW MODE
------------------------------------------------------------

• Enable:

  Follow

to keep the player centered automatically.

NOTE:
------------------------------------------------------------

Dragging the map automatically disables follow mode.


ADD MARKERS
------------------------------------------------------------

• RIGHT CLICK

anywhere on the map to place a marker.


NAVIGATE TO A MARKER
------------------------------------------------------------

Inside the marker panel:

• Click:

  Nav

You will see:

• Heading arrow
• Route line
• Distance remaining


REMOVE MARKERS
------------------------------------------------------------

• Click:

  X

beside a marker.



============================================================
                    FULLSCREEN MODE
============================================================

• Click:

  Fullscreen

for fullscreen navigation mode.



============================================================
                    SAVED SETTINGS
============================================================

  Your settings are automatically saved in:

  settings.json

Advanced users may edit this file directly.

If building from source, copy:

  settings.example.json

rename the copy to:

  settings.json

then enter your own server address, RCON port, WhalleyBot token, and SteamID64.



============================================================
                    RESETTING SETTINGS
============================================================

To reset all settings:

• Delete:

  settings.json

• Restart:

  SCUM-GPS.exe

The setup window will appear again.



============================================================
                      TROUBLESHOOTING
============================================================


GPS DOES NOT UPDATE
------------------------------------------------------------

Check:

• SCUM server is running
• You are online in-game
• Token is correct
• Steam ID is correct
• RCON Port is correct


BROWSER DOES NOT OPEN
------------------------------------------------------------

Open this manually in your browser:

  http://127.0.0.1:8000


WINDOWS SMARTSCREEN WARNING
------------------------------------------------------------

Because this is an unsigned custom EXE,
Windows may show:

  "Windows protected your PC"

Click:

  More Info
  →
  Run Anyway


============================================================
                    BUILDING FROM SOURCE
============================================================

If you want to run or build SCUM GPS from source:

1. Install Python 3.12 or newer.

2. Open a terminal in the SCUM-GPS folder.

3. Install requirements:

   pip install -r requirements.txt

4. Copy:

   settings.example.json

   and rename the copy to:

   settings.json

5. Edit settings.json with your own server information.

6. Run the app:

   python app.py

OR build the EXE:

   pyinstaller SCUM-GPS.spec
============================================================
                           NOTES
============================================================

This project is intended for:

• Private servers
• Single-player/self-hosted servers
• Community servers with permission

Use responsibly.



============================================================
                          CREDITS
============================================================

Built for the SCUM community using:

• Python
• FastAPI
• WebSockets
• PyInstaller
• WhalleyBot RCON


============================================================
                        END OF FILE
============================================================


Source Code

GitHub:

https://github.com/YOURNAME/SCUM-GPS