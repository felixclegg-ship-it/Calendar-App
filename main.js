const { app, BrowserWindow, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");

const eventsFilePath = path.join(__dirname, "events.json");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    title: "My little calendar",
    width: 283,
    height: 330,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    frame: false, 
    transparent: true,
    background: "#00000000",
    webPreferences: {
      contextIsolation: true,
      spellcheck: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));
}

function createPopupWindow() {
  const popupWindow = new BrowserWindow({
    title: "Events",
    width: 400,
    height: 415,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    transparent: true,
    background: "#00000000",
    webPreferences: {
      contextIsolation: true,
      spellcheck: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  popupWindow.loadFile(path.join(__dirname, "popup.html"));
}

function ensureEventsFile() {
  try {
    if (!fs.existsSync(eventsFilePath)) {
      fs.writeFileSync(eventsFilePath, "[]", "utf8");
    }
  } catch (error) {
    console.error("Error ensuring events file:", error);
  }
}

function readEventsFromFile() {
  try {
    ensureEventsFile();
    const raw = fs.readFileSync(eventsFilePath, "utf8").trim();
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading events file:", error);
    return [];
  }
}

function writeEventsToFile(events) {
  try {
    fs.writeFileSync(eventsFilePath, JSON.stringify(events, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error writing events file:", error);
    return false;
  }
}

// IPC handler for opening the popup window
ipcMain.on("open-events-popup", (event) => {
  createPopupWindow();
});

ipcMain.handle("load-events", () => {
  return readEventsFromFile();
});

ipcMain.handle("save-event", (event, newEvent) => {
  if (!newEvent || !newEvent.date || !newEvent.event_name) {
    return readEventsFromFile();
  }

  const storedEvents = readEventsFromFile();
  storedEvents.push({
    date: newEvent.date,
    event_name: newEvent.event_name
  });
  writeEventsToFile(storedEvents);
  return storedEvents;
});

ipcMain.handle("delete-event", (event, eventIndex) => {
  const storedEvents = readEventsFromFile();
  if (typeof eventIndex !== 'number' || eventIndex < 0 || eventIndex >= storedEvents.length) {
    return storedEvents;
  }

  storedEvents.splice(eventIndex, 1);
  writeEventsToFile(storedEvents);
  return storedEvents;
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
