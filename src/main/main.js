const { app, BrowserWindow, ipcMain, Tray, Menu, dialog, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const dns = require('dns').promises;
const { exec } = require('child_process');

const { detectV2rayN } = require('./v2rayDetector');
const V2rayConfigManager = require('./v2rayConfigManager');
const { getRunningProcesses } = require('./processScanner');
const { DEFAULT_DOMESTIC_SERVICES, fetchOnlineDomesticList } = require('./domesticRules');

// Switches to avoid shader cache locking conflicts on Windows
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
app.commandLine.appendSwitch('no-sandbox');

// Ensure single instance lock so multiple clicks don't conflict over disk cache
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

let mainWindow = null;
let tray = null;
let configManager = null;
let currentV2rayDir = null;

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
});

// Domain ping helper function
async function pingDomain(rawDomain) {
  const host = rawDomain
    .replace(/^(\*\.|\.)/, '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .trim();

  if (!host || host.includes(':')) {
    return { success: false, error: 'Invalid' };
  }

  const start = Date.now();
  try {
    const { address } = await dns.lookup(host);
    return new Promise((resolve) => {
      const s = new net.Socket();
      s.setTimeout(2500);
      s.connect(443, address, () => {
        const ms = Date.now() - start;
        s.destroy();
        resolve({ success: true, latency: ms, ip: address });
      });
      s.on('error', () => {
        const s80 = new net.Socket();
        s80.setTimeout(2000);
        s80.connect(80, address, () => {
          const ms = Date.now() - start;
          s80.destroy();
          resolve({ success: true, latency: ms, ip: address });
        });
        s80.on('error', () => resolve({ success: false, error: 'Refused' }));
        s80.on('timeout', () => { s80.destroy(); resolve({ success: false, error: 'Timeout' }); });
      });
      s.on('timeout', () => {
        s.destroy();
        resolve({ success: false, error: 'Timeout' });
      });
    });
  } catch (err) {
    return { success: false, error: err.code || err.message };
  }
}

async function createWindow() {
  const iconPath = path.join(__dirname, '..', '..', 'app.ico');

  mainWindow = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 920,
    minHeight: 640,
    title: 'v2rayN Bypass Companion',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: '#080b11',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const prodPath = path.join(__dirname, '..', '..', 'dist', 'index.html');
  if (fs.existsSync(prodPath)) {
    await mainWindow.loadFile(prodPath);
  } else if (process.env.VITE_DEV_SERVER_URL) {
    await mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    await mainWindow.loadURL('http://localhost:5173');
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, '..', '..', 'app.ico');
  const icon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty();

  tray = new Tray(icon);
  tray.setToolTip('v2rayN Bypass Companion');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'نمایش پنجره برنامه',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'اعمال فوری قوانین (Sync Rules)',
      click: async () => {
        if (configManager) {
          const state = configManager.loadState();
          await configManager.applyBypassRules(state);
        }
      }
    },
    { type: 'separator' },
    {
      label: 'خروج کامل',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
}

function setupIpc() {
  ipcMain.handle('v2ray:detect', async () => {
    const res = await detectV2rayN();
    if (res.found && res.dir) {
      currentV2rayDir = res.dir;
      configManager = new V2rayConfigManager(currentV2rayDir);
    }
    return res;
  });

  ipcMain.handle('v2ray:set-path', async (_, dir) => {
    if (fs.existsSync(dir)) {
      currentV2rayDir = dir;
      configManager = new V2rayConfigManager(currentV2rayDir);
      return { success: true, dir };
    }
    return { success: false, error: 'Path does not exist' };
  });

  ipcMain.handle('v2ray:get-state', async () => {
    if (!configManager) {
      const res = await detectV2rayN();
      if (res.found) {
        currentV2rayDir = res.dir;
        configManager = new V2rayConfigManager(currentV2rayDir);
      }
    }
    return configManager ? configManager.loadState() : null;
  });

  ipcMain.handle('v2ray:save-state', async (_, state) => {
    if (configManager) {
      configManager.saveState(state);
      return { success: true };
    }
    return { success: false };
  });

  ipcMain.handle('v2ray:apply', async (_, state) => {
    if (!configManager) {
      const res = await detectV2rayN();
      if (res.found) {
        currentV2rayDir = res.dir;
        configManager = new V2rayConfigManager(currentV2rayDir);
      }
    }
    if (configManager) {
      return await configManager.applyBypassRules(state);
    }
    return { success: false, message: 'v2rayN directory not configured' };
  });

  ipcMain.handle('apps:get-running', async () => {
    return await getRunningProcesses();
  });

  ipcMain.handle('domestic:get-default', () => {
    return DEFAULT_DOMESTIC_SERVICES;
  });

  ipcMain.handle('domestic:fetch-online', async (_, url) => {
    try {
      const domains = await fetchOnlineDomesticList(url);
      return { success: true, count: domains.length, domains: domains.slice(0, 500) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('dialog:open-exe', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'انتخاب فایل اجرایی نرم‌افزار (.exe)',
      filters: [{ name: 'Executable Files', extensions: ['exe'] }],
      properties: ['openFile']
    });
    if (!canceled && filePaths.length > 0) {
      const p = filePaths[0];
      return {
        path: p,
        exe: path.basename(p),
        name: path.basename(p, '.exe')
      };
    }
    return null;
  });

  ipcMain.handle('system:open-v2rayn', async () => {
    if (currentV2rayDir) {
      const exe = path.join(currentV2rayDir, 'v2rayN.exe');
      if (fs.existsSync(exe)) {
        exec(`powershell -NoProfile -Command "Start-Process -FilePath '${exe}' -WorkingDirectory '${currentV2rayDir}'"`);
        return { success: true };
      }
    }
    return { success: false };
  });

  // Ping domain
  ipcMain.handle('net:ping-domain', async (_, domain) => {
    return await pingDomain(domain);
  });

  // Export config
  ipcMain.handle('config:export', async () => {
    if (!configManager) return { success: false };
    const state = configManager.loadState();
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'ذخیره فایل پشتیبان تنظیمات',
      defaultPath: 'v2rayn-bypass-backup.json',
      filters: [{ name: 'JSON Files', extensions: ['json'] }]
    });
    if (!canceled && filePath) {
      fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
      return { success: true, filePath };
    }
    return { success: false };
  });

  // Import config
  ipcMain.handle('config:import', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'انتخاب فایل پشتیبان JSON',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
      properties: ['openFile']
    });
    if (!canceled && filePaths.length > 0) {
      try {
        const raw = fs.readFileSync(filePaths[0], 'utf8');
        const state = JSON.parse(raw);
        if (configManager) {
          configManager.saveState(state);
        }
        return { success: true, state };
      } catch (e) {
        return { success: false, error: e.message };
      }
    }
    return { success: false };
  });

  // Windows startup
  ipcMain.handle('system:get-startup', () => {
    return app.getLoginItemSettings().openAtLogin;
  });

  ipcMain.handle('system:toggle-startup', (_, enabled) => {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      args: ['--hidden']
    });
    return app.getLoginItemSettings().openAtLogin;
  });
}

app.whenReady().then(async () => {
  setupIpc();
  createTray();
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Keep app running in tray
  }
});
