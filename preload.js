const { contextBridge, ipcRenderer } = require("electron"); 

contextBridge.exposeInMainWorld("electronAPI", {
    appReady: true,
    openEventsPopup: () => ipcRenderer.send("open-events-popup"),
    loadEvents: () => ipcRenderer.invoke("load-events"),
    saveEvent: (eventData) => ipcRenderer.invoke("save-event", eventData),
    deleteEvent: (eventIndex) => ipcRenderer.invoke("delete-event", eventIndex)
});