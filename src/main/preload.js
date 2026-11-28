const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  detectV2rayN: () => ipcRenderer.invoke('v2ray:detect'),
  setV2rayPath: (dir) => ipcRenderer.invoke('v2ray:set-path', dir),
  getState: () => ipcRenderer.invoke('v2ray:get-state'),
  saveState: (state) => ipcRenderer.invoke('v2ray:save-state', state),
  applyBypassRules: (state) => ipcRenderer.invoke('v2ray:apply', state),
  getRunningProcesses: () => ipcRenderer.invoke('apps:get-running'),
  getDefaultDomesticServices: () => ipcRenderer.invoke('domestic:get-default'),
  fetchOnlineDomesticList: (url) => ipcRenderer.invoke('domestic:fetch-online', url),
  browseForExe: () => ipcRenderer.invoke('dialog:open-exe'),
  openV2rayN: () => ipcRenderer.invoke('system:open-v2rayn'),
  pingDomain: (domain) => ipcRenderer.invoke('net:ping-domain', domain),
  exportConfig: () => ipcRenderer.invoke('config:export'),
  importConfig: () => ipcRenderer.invoke('config:import'),
  getStartupStatus: () => ipcRenderer.invoke('system:get-startup'),
  toggleStartup: (enabled) => ipcRenderer.invoke('system:toggle-startup', enabled)
});
