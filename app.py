import asyncio
import json
import re
import sys
import threading
import time
import webbrowser
from pathlib import Path
from typing import Optional

import pyperclip
import tkinter as tk
import uvicorn
from fastapi import FastAPI, WebSocket
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from rcon.source import Client
from tkinter import messagebox


def resource_path(relative_path: str) -> Path:
    if hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS) / relative_path
    return Path(__file__).parent / relative_path


def writable_base_dir() -> Path:
    if getattr(sys, "frozen", False):
        return Path(sys.executable).parent
    return Path(__file__).parent


BASE_DIR = writable_base_dir()
STATIC_DIR = resource_path("static")
SETTINGS_PATH = BASE_DIR / "settings.json"

app = FastAPI()
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

clients: set[WebSocket] = set()
settings = {}

clipboard_rotation = {
    "pitch": None,
    "yaw": None,
    "roll": None,
    "lastText": "",
}


def load_settings():
    if SETTINGS_PATH.exists():
        with open(SETTINGS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return None


def save_settings(data):
    with open(SETTINGS_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def setup_window():
    root = tk.Tk()
    root.title("SCUM GPS Setup")
    root.geometry("520x340")
    root.resizable(False, False)

    fields = {
        "SCUM Server Address": "",
        "RCON Port": "",
        "WhalleyBot Config Token": "",
        "Steam ID": "",
        "Poll Seconds": "2",
    }

    entries = {}

    def show_token_help():
        help_window = tk.Toplevel(root)
        help_window.title("Where to find your WhalleyBot Config Token")
        help_window.geometry("760x760")
        help_window.resizable(True, True)

        help_text = (
            "In WhalleyBot:\n\n"
            "1. Open the left sidebar\n"
            "2. Click Main Settings\n"
            "3. Find the Configuration section\n"
            "4. Copy the Token value"
        )

        tk.Label(
            help_window,
            text=help_text,
            font=("Arial", 11),
            wraplength=720,
            justify="left",
        ).pack(pady=10)

        img_path = STATIC_DIR / "help-token.png"

        try:
            image = tk.PhotoImage(file=str(img_path))
            image_label = tk.Label(help_window, image=image)
            image_label.image = image
            image_label.pack(padx=10, pady=10)
        except Exception as e:
            tk.Label(
                help_window,
                text=f"Could not load help image:\n{img_path}\n\n{e}",
                fg="red",
            ).pack(pady=20)

    tk.Label(root, text="SCUM GPS Setup", font=("Arial", 16, "bold")).pack(pady=10)

    form = tk.Frame(root)
    form.pack(padx=20, pady=5, fill="x")

    for label, default in fields.items():
        row = tk.Frame(form)
        row.pack(fill="x", pady=4)

        label_frame = tk.Frame(row)
        label_frame.pack(side="left")

        tk.Label(label_frame, text=label, width=22, anchor="w").pack(side="left")

        if label == "WhalleyBot Config Token":
            tk.Button(label_frame, text="?", width=2, command=show_token_help).pack(side="left")

        entry = tk.Entry(row)
        entry.insert(0, default)
        entry.pack(side="right", expand=True, fill="x")
        entries[label] = entry

    def submit():
        try:
            data = {
                "host": entries["SCUM Server Address"].get().strip(),
                "port": int(entries["RCON Port"].get().strip()),
                "password": entries["WhalleyBot Config Token"].get().strip(),
                "steamId": entries["Steam ID"].get().strip(),
                "pollSeconds": float(entries["Poll Seconds"].get().strip()),
            }
        except ValueError:
            messagebox.showerror(
                "Invalid Settings",
                "RCON Port and Poll Seconds must be numbers.",
            )
            return

        if not data["host"] or not data["password"] or not data["steamId"]:
            messagebox.showerror(
                "Missing Info",
                "Please fill in all required fields.",
            )
            return

        try:
            save_settings(data)
            messagebox.showinfo(
                "Settings Saved",
                f"Settings saved to:\n\n{SETTINGS_PATH}",
            )
            root.destroy()
        except Exception as e:
            messagebox.showerror(
                "Save Failed",
                f"Could not save settings:\n\n{SETTINGS_PATH}\n\n{e}",
            )

    tk.Button(root, text="Save and Start GPS", command=submit, height=2).pack(pady=18)
    root.mainloop()


settings = load_settings()

if settings is None:
    setup_window()
    settings = load_settings()

if settings is None:
    raise RuntimeError("Settings were not created.")


def read_clipboard_rotation():
    try:
        text = pyperclip.paste()
    except Exception:
        return

    if not text or text == clipboard_rotation["lastText"]:
        return

    match = re.search(
        r"\{X=(-?\d+(?:\.\d+)?)\s+Y=(-?\d+(?:\.\d+)?)\s+Z=(-?\d+(?:\.\d+)?)\|P=(-?\d+(?:\.\d+)?)\s+Y=(-?\d+(?:\.\d+)?)\s+R=(-?\d+(?:\.\d+)?)\}",
        text,
    )

    if not match:
        return

    clipboard_rotation["lastText"] = text
    clipboard_rotation["pitch"] = float(match.group(4))
    clipboard_rotation["yaw"] = float(match.group(5))
    clipboard_rotation["roll"] = float(match.group(6))


def get_player_location() -> Optional[dict]:
    read_clipboard_rotation()

    with Client(
        settings["host"],
        int(settings["port"]),
        passwd=settings["password"],
        timeout=10,
    ) as client:
        response = client.run("ListPlayers")

    steam_id = str(settings["steamId"])
    steam_pattern = rf'"SteamID"\s*:\s*"{steam_id}"'
    steam_match = re.search(steam_pattern, response)

    if not steam_match:
        return None

    start = max(0, steam_match.start() - 500)
    end = min(len(response), steam_match.end() + 1200)
    chunk = response[start:end]

    name_match = re.search(r'"PlayerName"\s*:\s*"([^"]+)"', chunk)
    loc_match = re.search(r'"Location"\s*:\s*"(-?\d+)\s+(-?\d+)\s+(-?\d+)"', chunk)
    vehicle_match = re.search(r'"InVehicle"\s*:\s*(true|false)', chunk)
    vehicle_class_match = re.search(r'"VehicleClass"\s*:\s*"([^"]*)"', chunk)

    if not loc_match:
        return None

    x, y, z = map(int, loc_match.groups())

    return {
        "name": name_match.group(1) if name_match else "Player",
        "steamId": steam_id,
        "x": x,
        "y": y,
        "z": z,
        "yaw": clipboard_rotation["yaw"],
        "pitch": clipboard_rotation["pitch"],
        "roll": clipboard_rotation["roll"],
        "hasClipboardRotation": clipboard_rotation["yaw"] is not None,
        "inVehicle": vehicle_match.group(1) == "true" if vehicle_match else False,
        "vehicleClass": vehicle_class_match.group(1) if vehicle_class_match else "",
        "online": True,
    }


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    clients.add(websocket)

    try:
        while True:
            await websocket.receive_text()
    except Exception:
        clients.discard(websocket)


async def location_loop():
    while True:
        try:
            location = get_player_location()

            if location:
                dead_clients = []

                for websocket in clients:
                    try:
                        await websocket.send_json(location)
                    except Exception:
                        dead_clients.append(websocket)

                for websocket in dead_clients:
                    clients.discard(websocket)

                print(location)
            else:
                print("Player location not found.")

        except Exception as e:
            print("Location read failed:", e)

        await asyncio.sleep(float(settings.get("pollSeconds", 2)))


@app.on_event("startup")
async def startup():
    asyncio.create_task(location_loop())


def open_browser():
    time.sleep(1.5)
    webbrowser.open("http://127.0.0.1:8000")


if __name__ == "__main__":
    threading.Thread(target=open_browser, daemon=True).start()

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
        reload=False,
    )