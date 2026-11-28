const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

/**
 * Searches for running v2rayN processes or common installation directories.
 */
async function detectV2rayN() {
  const possiblePaths = [];

  // 1. Try finding by running process
  try {
    const { stdout } = await execAsync(
      'powershell -NoProfile -Command "(Get-Process -Name v2rayN -ErrorAction SilentlyContinue).Path"'
    );
    const procPath = stdout.trim();
    if (procPath && fs.existsSync(procPath)) {
      possiblePaths.push(path.dirname(procPath));
    }
  } catch (err) {
    // Ignore error if process not running
  }

  // 2. Check common known locations
  const userProfile = process.env.USERPROFILE || 'C:\\Users\\Default';
  const candidateDirs = [
    'C:\\Users\\0926163965\\Downloads\\v2rayN-windows-64-desktop\\v2rayN-windows-64',
    path.join(userProfile, 'Downloads', 'v2rayN-windows-64-desktop', 'v2rayN-windows-64'),
    path.join(userProfile, 'Downloads', 'v2rayN-windows-64'),
    path.join(userProfile, 'Downloads', 'v2rayN'),
    'C:\\Program Files\\v2rayN',
    'C:\\Program Files (x86)\\v2rayN',
    'D:\\v2rayN',
    'C:\\v2rayN'
  ];

  for (const dir of candidateDirs) {
    if (!possiblePaths.includes(dir) && fs.existsSync(dir)) {
      const exePath = path.join(dir, 'v2rayN.exe');
      if (fs.existsSync(exePath)) {
        possiblePaths.push(dir);
      }
    }
  }

  // Validate the best directory candidate
  for (const dir of possiblePaths) {
    const dbPath = path.join(dir, 'guiConfigs', 'guiNDB.db');
    const configPath = path.join(dir, 'binConfigs', 'config.json');
    if (fs.existsSync(dbPath) || fs.existsSync(configPath)) {
      return {
        found: true,
        dir,
        exePath: path.join(dir, 'v2rayN.exe'),
        dbPath,
        configPath,
        isRunning: await isProcessRunning('v2rayN'),
        isCoreRunning: (await isProcessRunning('xray')) || (await isProcessRunning('sing-box'))
      };
    }
  }

  return {
    found: false,
    dir: null,
    dbPath: null,
    configPath: null,
    isRunning: false,
    isCoreRunning: false
  };
}

async function isProcessRunning(name) {
  try {
    const { stdout } = await execAsync(
      `powershell -NoProfile -Command "(Get-Process -Name '${name}' -ErrorAction SilentlyContinue).Count"`
    );
    const count = parseInt(stdout.trim(), 10);
    return !isNaN(count) && count > 0;
  } catch {
    return false;
  }
}

module.exports = {
  detectV2rayN,
  isProcessRunning
};
