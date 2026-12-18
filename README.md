# bt-obs-controller

This Node.js project allows you to control OBS Studio scene changes using the SMC Pad Pocket Bluetooth MIDI controller from M-Vave. Each pad on the device can be mapped to a different OBS scene, enabling wireless, hands-on scene switching for live production or streaming.

## Features
- Maps each pad on the SMC Pad Pocket to a specific OBS scene
- Uses MIDI over Bluetooth for wireless control
- Securely connects to OBS via obs-websocket
- Easily configurable via `.env` and mapping tables

## Requirements
- Node.js (v18 or later recommended)
- OBS Studio with the [obs-websocket](https://github.com/obsproject/obs-websocket) plugin enabled (OBS 28+ includes it by default)
- SMC Pad Pocket (M-Vave) connected via Bluetooth

## Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd bt-obs-controller
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure OBS WebSocket:**
   - Ensure obs-websocket is enabled in OBS Studio.
   - Note your WebSocket server address and password (default: ws://localhost:4455).

4. **Create a `.env` file:**
   ```env
   OBS_WS_ADDRESS=ws://localhost:4455
   OBS_WS_PASSWORD=your_password_here
   ```

5. **Connect your SMC Pad Pocket via Bluetooth.**

6. **Check the MIDI input:**
   ```bash
   node obs-scene-changer.js --list-midi
   ```
   The script selects the input containing `SMC-PAD Pocket` by default, ignoring case.
   If the input has a different name (for example, a virtual MIDI bridge), add
   `MIDI_INPUT_NAME=your input name` to `.env`. Use enough of the name to match
   exactly one input. Port numbers can change, so the script does not use a fixed number.
   If the controller is missing, see the Windows Bluetooth MIDI section below.

7. **Edit the `padToScene` mapping** in `obs-scene-changer.js` to match your OBS scene names.

8. **Run the script:**
   ```bash
   node obs-scene-changer.js
   ```

## Usage
- Press a pad on the SMC Pad Pocket to switch to the mapped OBS scene.
- The script will log pad presses and scene changes in the console.
- The existing mapping expects note-on messages on MIDI channel 10 (status 153);
  the controller's pad notes and channel must match the mapping in the script.

## Windows Bluetooth MIDI

Bluetooth pairing alone does not guarantee that the input is available to this
script: the `midi` package uses the Windows WinMM API. If `--list-midi` shows
only another device, do not select it as the controller.

On supported Windows 11 versions, one option is Microsoft's
[Windows MIDI Services preview tools and Bluetooth LE MIDI transport](https://github.com/microsoft/MIDI/releases/latest).
These are optional preview software. Install the matching Tools and Transports
packages and enable the Bluetooth transport using MIDI Troubleshooting and
Repair if needed. Check `--list-midi` again: a paired controller may connect
automatically. If it does not, open **Windows MIDI (Preview) > Bluetooth MIDI
Setup** from the Start menu and connect the powered-on controller. You can also
use `midi bluetooth list` and, if needed, `midi bluetooth connect <device id>`
from the installed Tools folder as described in
[Microsoft's Bluetooth transport documentation](https://microsoft.github.io/MIDI/kb/ble-midi-transport-architecture/).
Check for connection errors there, then rerun `--list-midi`. The controller must
appear in that list before this script can open it. Alternatively, a compatible
MIDI bridge can route Bluetooth input to a WinMM virtual input; set
`MIDI_INPUT_NAME` to that virtual input's name.

After connecting, verify pad presses and scene switching with OBS running. If
the input opens but pads do not log, check the device's MIDI channel and note
assignments; they may differ from the existing mapping.

## Security
- Your `.env` file is included in `.gitignore` and will not be committed to version control.

---

For questions or contributions, open an issue or pull request!
