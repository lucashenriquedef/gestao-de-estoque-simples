// Copyright © 2026 Lucas Henrique de Freitas Frota. Licensed under MIT; see LICENSE.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vitrine', Object.freeze({
  loadState: () => ipcRenderer.invoke('store:load'),
  saveState: raw => ipcRenderer.invoke('store:save', raw),
  saveDocument: document => ipcRenderer.invoke('document:save', document),
  readDocument: id => ipcRenderer.invoke('document:read', id),
  deleteDocument: id => ipcRenderer.invoke('document:delete', id),
  exportBackup: () => ipcRenderer.invoke('backup:export'),
  exportSaleReceipt: payload => ipcRenderer.invoke('receipt:export', payload),
  downloadManual: () => ipcRenderer.invoke('manual:download'),
  exportReport: payload => ipcRenderer.invoke('report:export', payload),
  printCurrentDocument: () => ipcRenderer.invoke('print:current-document'),
  importBackup: () => ipcRenderer.invoke('backup:import'),
  stageOnboardingBackup: () => ipcRenderer.invoke('backup:stage-onboarding'),
  clearStagedBackup: () => ipcRenderer.invoke('backup:clear-staged'),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  setWindowBackgroundColor: color => ipcRenderer.invoke('window:set-background-color', color),
  toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  onWindowState: callback => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('window:visibility', listener);
    return () => ipcRenderer.removeListener('window:visibility', listener);
  },
  resetApplication: () => ipcRenderer.invoke('app:reset')
}));
