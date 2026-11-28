const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const REMARKS_APPS = 'BypassCompanionApps';
const REMARKS_DOMAINS = 'BypassCompanionDomains';

class V2rayConfigManager {
  constructor(v2rayDir) {
    this.v2rayDir = v2rayDir;
    this.dbPath = path.join(v2rayDir, 'guiConfigs', 'guiNDB.db');
    this.configPath = path.join(v2rayDir, 'binConfigs', 'config.json');
    this.storagePath = path.join(process.env.APPDATA || '.', 'v2rayn-bypass-companion', 'storage.json');
    this.ensureStorageDir();
  }

  ensureStorageDir() {
    const dir = path.dirname(this.storagePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  loadState() {
    if (fs.existsSync(this.storagePath)) {
      try {
        return JSON.parse(fs.readFileSync(this.storagePath, 'utf8'));
      } catch (e) {
        console.error('Error loading storage state:', e);
      }
    }
    return {
      bypassedApps: [
        { name: 'Google Chrome', exe: 'chrome.exe', enabled: false },
        { name: 'Telegram Messenger', exe: 'Telegram.exe', enabled: true },
        { name: 'Internet Download Manager', exe: 'IDMan.exe', enabled: true },
        { name: 'AnyDesk Remote', exe: 'AnyDesk.exe', enabled: true },
        { name: 'Bazaar', exe: 'CafeBazaar.exe', enabled: true }
      ],
      bypassedDomains: [
        'shaparak.ir',
        '*.bankmellat.ir',
        '*.bmi.ir',
        '*.sb24.ir',
        '*.tejaratbank.ir',
        'divar.ir',
        'snapp.ir',
        'torob.com',
        'aparat.com',
        'telewebion.com',
        'digikala.com'
      ],
      domesticListsEnabled: true,
      lastSyncTime: null
    };
  }

  saveState(state) {
    fs.writeFileSync(this.storagePath, JSON.stringify(state, null, 2), 'utf8');
  }

  /**
   * Applies the bypass rules directly to v2rayN's database (guiNDB.db)
   * and active config (binConfigs/config.json).
   * Separates Apps and Domains into distinct clean rules.
   */
  async applyBypassRules(state) {
    const activeApps = state.bypassedApps
      .filter(a => a.enabled)
      .map(a => a.exe.toLowerCase().trim())
      .filter(Boolean);

    // Clean and normalize domains for Xray-core routing syntax:
    // Xray does NOT support "*.example.com" glob syntax; it uses "domain:example.com" for subdomain matching.
    const XRAY_PREFIX_RE = /^(domain|full|regexp|keyword|geosite|ext):/i;
    let activeDomains = [...state.bypassedDomains]
      .map(d => d.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase())
      .filter(d => Boolean(d) && d !== 'geosite:ir')
      .map(d => {
        if (XRAY_PREFIX_RE.test(d)) return d;
        const stripped = d.replace(/^(\*\.|\.)+/, '');
        return stripped ? `domain:${stripped}` : '';
      })
      .filter(Boolean);

    if (state.domesticListsEnabled) {
      activeDomains.unshift('domain:ir');
    }

    activeDomains = [...new Set(activeDomains)];

    const results = {
      dbUpdated: false,
      configUpdated: false,
      message: ''
    };

    // 1. Update SQLite DB (guiNDB.db) in RoutingItem
    if (fs.existsSync(this.dbPath)) {
      try {
        const db = new DatabaseSync(this.dbPath);
        const rows = db.prepare('SELECT Id, RuleSet, IsActive FROM RoutingItem WHERE IsActive = 1').all();

        for (const row of rows) {
          let ruleSet = [];
          try {
            ruleSet = JSON.parse(row.RuleSet || '[]');
          } catch {
            ruleSet = [];
          }

          // Remove any existing companion rules
          ruleSet = ruleSet.filter(
            r => r.Remarks !== REMARKS_APPS &&
                 r.Remarks !== REMARKS_DOMAINS &&
                 r.Remarks !== 'BypassCompanionRules'
          );

          // Rule A: Bypassed Apps (Process)
          if (activeApps.length > 0) {
            ruleSet.unshift({
              Id: '98' + Date.now().toString().slice(-14),
              OutboundTag: 'direct',
              Process: activeApps,
              Enabled: true,
              Remarks: REMARKS_APPS
            });
          }

          // Rule B: Bypassed Domains (Domain)
          if (activeDomains.length > 0) {
            ruleSet.unshift({
              Id: '99' + Date.now().toString().slice(-14),
              OutboundTag: 'direct',
              Domain: activeDomains,
              Enabled: true,
              Remarks: REMARKS_DOMAINS
            });
          }

          db.prepare('UPDATE RoutingItem SET RuleSet = ? WHERE Id = ?').run(
            JSON.stringify(ruleSet),
            row.Id
          );
        }

        db.close();
        results.dbUpdated = true;
      } catch (err) {
        console.error('Error updating SQLite guiNDB.db:', err);
        results.message += `DB Error: ${err.message}. `;
      }
    }

    // 2. Update binConfigs/config.json directly
    if (fs.existsSync(this.configPath)) {
      try {
        const raw = fs.readFileSync(this.configPath, 'utf8');
        const config = JSON.parse(raw);

        if (!config.routing) {
          config.routing = { domainStrategy: 'AsIs', rules: [] };
        }
        if (!Array.isArray(config.routing.rules)) {
          config.routing.rules = [];
        }

        // Filter out old companion rules
        config.routing.rules = config.routing.rules.filter(
          r => r._companion_tag !== REMARKS_APPS &&
               r._companion_tag !== REMARKS_DOMAINS &&
               r._companion_tag !== 'BypassCompanionRules'
        );

        // Clean any geosite:ir from dns servers if present
        if (config.dns && Array.isArray(config.dns.servers)) {
          for (const s of config.dns.servers) {
            if (s && typeof s === 'object' && Array.isArray(s.domains)) {
              s.domains = s.domains.filter(d => d !== 'geosite:ir');
            }
          }
        }

        // Add domain direct rule
        if (activeDomains.length > 0) {
          config.routing.rules.unshift({
            _companion_tag: REMARKS_DOMAINS,
            type: 'field',
            outboundTag: 'direct',
            domain: activeDomains
          });
        }

        // Add process direct rule
        if (activeApps.length > 0) {
          config.routing.rules.unshift({
            _companion_tag: REMARKS_APPS,
            type: 'field',
            outboundTag: 'direct',
            process: activeApps
          });
        }

        fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2), 'utf8');
        results.configUpdated = true;
      } catch (err) {
        console.error('Error updating binConfigs/config.json:', err);
        results.message += `Config Error: ${err.message}. `;
      }
    }

    state.lastSyncTime = new Date().toISOString();
    this.saveState(state);

    return results;
  }
}

module.exports = V2rayConfigManager;
