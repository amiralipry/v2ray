const { exec } = require('child_process');
const util = require('util');
const path = require('path');
const execAsync = util.promisify(exec);

// System processes to hide by default so the list is clean and focused on user apps
const SYSTEM_IGNORES = new Set([
  'svchost',
  'conhost',
  'csrss',
  'smss',
  'lsass',
  'services',
  'wininit',
  'winlogon',
  'fontdrvhost',
  'dwm',
  'sihost',
  'taskhostw',
  'explorer',
  'runtimebroker',
  'shellexperiencehost',
  'searchhost',
  'startmenuexperiencehost',
  'ctfmon',
  'dllhost',
  'applicationframehost',
  'system',
  'idle'
]);

async function getRunningProcesses() {
  const psScript = `
    Get-Process | Where-Object { $_.Path } | Select-Object ProcessName, Path, Company, Id -Unique | ConvertTo-Json -Compress
  `;

  try {
    const { stdout } = await execAsync(
      `powershell -NoProfile -Command "${psScript.replace(/\n/g, ' ')}"`,
      { maxBuffer: 1024 * 1024 * 5 }
    );

    if (!stdout.trim()) {
      return [];
    }

    let parsed = JSON.parse(stdout);
    if (!Array.isArray(parsed)) {
      parsed = [parsed];
    }

    const seenExes = new Set();
    const result = [];

    for (const item of parsed) {
      if (!item.Path || !item.ProcessName) continue;
      const exeName = path.basename(item.Path);
      const lowerName = item.ProcessName.toLowerCase();

      if (SYSTEM_IGNORES.has(lowerName)) continue;
      if (seenExes.has(exeName.toLowerCase())) continue;

      seenExes.add(exeName.toLowerCase());

      result.push({
        pid: item.Id,
        name: item.ProcessName,
        exe: exeName,
        path: item.Path,
        company: item.Company || 'Unknown'
      });
    }

    // Sort alphabetically by ProcessName
    result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  } catch (err) {
    console.error('Error fetching running processes:', err);
    return [];
  }
}

module.exports = {
  getRunningProcesses
};
