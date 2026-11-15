const { execFile } = require('node:child_process');
const { createHash } = require('node:crypto');
const path = require('node:path');

function installedApps() {
  // Fixed command only: app names and identifiers never become shell code.
  const command = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.UTF8Encoding]::new(); @(Get-StartApps | Select-Object Name,AppID) | ConvertTo-Json -Compress";
  return new Promise((resolve,reject)=>execFile(path.join(process.env.SystemRoot || 'C:\\Windows','System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoProfile','-NonInteractive','-Command',command],{windowsHide:true,timeout:20000,maxBuffer:4*1024*1024,encoding:'utf8'},(error,stdout)=>{
    if (error) { reject(new Error('No se pudieron consultar las aplicaciones de Windows. Vuelve a intentarlo.')); return; }
    try {
      const raw = JSON.parse(stdout.replace(/^\uFEFF/,'') || '[]'), seen = new Set();
      const apps = (Array.isArray(raw) ? raw : [raw]).filter(x=>typeof x.Name === 'string' && typeof x.AppID === 'string' && !/^pulso$/i.test(x.Name)).map(x=>({id:'win:'+createHash('sha256').update(x.AppID).digest('hex').slice(0,32),name:x.Name.slice(0,100)})).filter(x=>{ if(seen.has(x.id)) return false; seen.add(x.id); return true; }).sort((a,b)=>a.name.localeCompare(b.name,'es'));
      resolve(apps);
    } catch { reject(new Error('Windows devolvió una lista que no se pudo leer. Vuelve a intentarlo.')); }
  }));
}
module.exports = { installedApps };
