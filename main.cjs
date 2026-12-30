// Copyright © 2026 Lucas Henrique de Freitas Frota. Licensed under MIT; see LICENSE.
const { app, BrowserWindow, Menu, shell, ipcMain, dialog, session, safeStorage } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const crypto = require('node:crypto');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, HeadingLevel, ShadingType } = require('docx');
const APP_NAME = 'Gestão de Estoque Simples';
const projectRepositoryUrl = 'https://github.com/lucashenriquedef/gestao-de-estoque-simples';
const protectedFilePrefix = 'GES-DPAPI-1:';
const protectedBufferPrefix = 'GES-BUFFER-1:';
const appDocumentPath = path.resolve(__dirname, 'index.html');
const appDocumentUrl = pathToFileURL(appDocumentPath).href;
const appDataRoot = app.getPath('appData');
const userDataRoot = path.join(appDataRoot, 'GestaoEstoqueSimplesV26');
const legacyDataRoot = path.join(appDataRoot, 'VitrineGestao');
const migrationMarker = path.join(appDataRoot, 'GestaoEstoqueSimplesV26-migrated.flag');
app.setPath('userData', userDataRoot);
app.setPath('sessionData', userDataRoot);
const dataFile = path.join(userDataRoot, 'store-data.json');
const legacyAccountFile = path.join(userDataRoot, 'account.json');
const docsDir = path.join(userDataRoot, 'documents');
let saveQueue = Promise.resolve();
let pendingSaves = 0;
let waitingToQuit = false;
let mainWindow = null;
let maximizeToggleInFlight = false;
const resettingContents = new Set();
const validId = value => /^[a-zA-Z0-9_-]{1,120}$/.test(String(value || ''));
const maxDocumentBytes = 50 * 1024 * 1024;
const backupMagic = Buffer.from('GESBACKUP\0\x01', 'binary');
const maxBackupManifestBytes = 8 * 1024 * 1024;
const maxBackupBytes = 2 * 1024 * 1024 * 1024;
let restoringBackup = false;
const pendingBackupImports = new Map();

async function initializeStorage() {
  await fs.mkdir(appDataRoot, { recursive: true });
  let alreadyMigrated = false;
  try { await fs.access(migrationMarker); alreadyMigrated = true; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (!alreadyMigrated) {
    let destinationHasAppData = false;
    for (const file of [dataFile]) {
      try { await fs.access(file); destinationHasAppData = true; break; }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    if (!destinationHasAppData) {
      try { await fs.cp(legacyDataRoot, userDataRoot, { recursive: true, force: false, errorOnExist: false }); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    await fs.writeFile(migrationMarker, '2.6.0\n', 'utf8');
  }
  await fs.mkdir(userDataRoot, { recursive: true, mode: 0o700 });
  await fs.chmod(userDataRoot, 0o700).catch(() => {});
  await fs.chmod(dataFile, 0o600).catch(() => {});
  await fs.rm(legacyAccountFile, { force: true }).catch(() => {});
  await fs.rm(path.join(legacyDataRoot, 'account.json'), { force: true }).catch(() => {});
  await fs.chmod(docsDir, 0o700).catch(() => {});
  try { for (const name of await fs.readdir(docsDir)) if (/^[a-zA-Z0-9_-]{1,120}\.(?:bin|json)$/.test(name)) await fs.chmod(path.join(docsDir, name), 0o600).catch(() => {}); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function assertPrimary(event) {
  if (!mainWindow || event.sender !== mainWindow.webContents || event.senderFrame !== event.sender.mainFrame || event.senderFrame?.url !== appDocumentUrl) {
    throw new Error('Origem da solicitação inválida.');
  }
}
function requireAppAccess(event) {
  assertPrimary(event);
  if (resettingContents.has(event.sender.id)) throw new Error('Os dados estão sendo apagados. Aguarde a reinicialização.');
}

async function protectLocalText(text) {
  // The released Windows build binds the encryption key to the signed-in Windows user via DPAPI.
  // Linux builds keep files under a mode-0700 profile with mode-0600 files; this is access control, not encryption at rest.
  if (process.platform !== 'win32') return String(text);
  if (!await safeStorage.isAsyncEncryptionAvailable()) throw new Error('A criptografia do Windows não está disponível. Os dados locais não foram gravados.');
  const encrypted = await safeStorage.encryptStringAsync(String(text));
  return protectedFilePrefix + encrypted.toString('base64');
}
async function unprotectLocalText(stored) {
  const text = String(stored);
  if (!text.startsWith(protectedFilePrefix)) return text;
  if (process.platform !== 'win32' || !await safeStorage.isAsyncEncryptionAvailable()) throw new Error('Não foi possível acessar os dados protegidos deste usuário do Windows.');
  const encrypted = Buffer.from(text.slice(protectedFilePrefix.length), 'base64');
  const decrypted = await safeStorage.decryptStringAsync(encrypted);
  return typeof decrypted === 'string' ? decrypted : decrypted.result;
}
async function writeProtectedText(filePath, text, options = {}) {
  const stored = await protectLocalText(text);
  await fs.writeFile(filePath, stored, { encoding: 'utf8', mode: 0o600, ...options });
}
async function readProtectedText(filePath) {
  const stored = await fs.readFile(filePath, 'utf8');
  const plain = await unprotectLocalText(stored);
  if (process.platform === 'win32' && !stored.startsWith(protectedFilePrefix)) await writeProtectedText(filePath, plain);
  return plain;
}
async function writeProtectedBuffer(filePath, data, options = {}) {
  const stored = await protectLocalText(protectedBufferPrefix + Buffer.from(data).toString('base64'));
  await fs.writeFile(filePath, Buffer.from(stored, 'utf8'), { mode: 0o600, ...options });
}
async function readProtectedBuffer(filePath) {
  const stored = await fs.readFile(filePath);
  const text = stored.toString('utf8');
  if (!text.startsWith(protectedFilePrefix)) {
    if (text.startsWith(protectedBufferPrefix)) {
      const bytes = Buffer.from(text.slice(protectedBufferPrefix.length), 'base64');
      if (process.platform === 'win32') await writeProtectedBuffer(filePath, bytes);
      return bytes;
    }
    if (process.platform === 'win32') await writeProtectedBuffer(filePath, stored);
    return stored;
  }
  const plain = await unprotectLocalText(text);
  const encoded = plain.startsWith(protectedBufferPrefix) ? plain.slice(protectedBufferPrefix.length) : plain;
  return Buffer.from(encoded, 'base64');
}
ipcMain.handle('window:minimize', event => { assertPrimary(event); if (!mainWindow || mainWindow.isDestroyed()) return false; mainWindow.minimize(); return true; });
ipcMain.handle('window:set-background-color', (event, color) => { assertPrimary(event); if (!mainWindow || mainWindow.isDestroyed()) return false; if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return false; mainWindow.setBackgroundColor(color); return true; });
ipcMain.handle('window:toggle-maximize', async event => {
  assertPrimary(event);
  const win = mainWindow;
  if (!win || win.isDestroyed()) return false;
  if (maximizeToggleInFlight) return win.isMaximized();
  maximizeToggleInFlight = true;
  try {
    const shouldMaximize = !win.isMaximized();
    await new Promise(resolve => {
      const eventName = shouldMaximize ? 'maximize' : 'unmaximize';
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        win.removeListener(eventName, finish);
        resolve();
      };
      const timer = setTimeout(finish, 500);
      win.once(eventName, finish);
      if (shouldMaximize) win.maximize(); else win.unmaximize();
      if (win.isMaximized() === shouldMaximize) queueMicrotask(finish);
    });
    return !win.isDestroyed() && win.isMaximized();
  } finally {
    maximizeToggleInFlight = false;
  }
});
ipcMain.handle('window:close', event => { assertPrimary(event); if (!mainWindow || mainWindow.isDestroyed()) return false; mainWindow.close(); return true; });

ipcMain.handle('app:reset', async event => {
  assertPrimary(event);
  const contentsId = event.sender.id;
  pendingBackupImports.delete(contentsId);
  if (resettingContents.has(contentsId)) throw new Error('A limpeza já está em andamento. Aguarde.');
  resettingContents.add(contentsId);
  try {
    await saveQueue;
    await session.defaultSession.clearStorageData();
    await session.defaultSession.clearCache();
    await fs.rm(legacyDataRoot, { recursive: true, force: true });
    await fs.rm(dataFile, { force: true });
    await fs.rm(legacyAccountFile, { force: true });
    await fs.rm(docsDir, { recursive: true, force: true });
    for (const name of await fs.readdir(userDataRoot)) {
      if (/^\.backup-(?:store|docs|old-store|old-docs)-/.test(name)) await fs.rm(path.join(userDataRoot, name), { recursive: true, force: true });
    }
    await fs.rm(migrationMarker, { force: true });
    await fs.writeFile(migrationMarker, 'reset-complete\n', 'utf8');
    return true;
  } finally { resettingContents.delete(contentsId); }
});
ipcMain.handle('store:load', async event => {
  requireAppAccess(event);
  try { return await readProtectedText(dataFile); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
});
ipcMain.handle('store:save', async (event, raw) => {
  requireAppAccess(event);
  checkBackupAvailable();
  if (typeof raw !== 'string' || raw.length > 64 * 1024 * 1024) throw new Error('Dados inválidos ou grandes demais.');
  JSON.parse(raw);
  pendingSaves += 1;
  const write = saveQueue.then(async () => {
    await fs.mkdir(userDataRoot, { recursive: true, mode: 0o700 });
    await fs.chmod(userDataRoot, 0o700).catch(() => {});
    const temp = `${dataFile}.${process.pid}.${Date.now()}.${crypto.randomBytes(5).toString('hex')}.tmp`;
    try {
      await writeProtectedText(temp, raw);
      await fs.rename(temp, dataFile);
    } finally {
      await fs.rm(temp, { force: true }).catch(() => {});
    }
    return true;
  }).finally(() => { pendingSaves -= 1; });
  saveQueue = write.catch(() => {});
  return write;
});
ipcMain.handle('document:save', async (event, doc) => {
  requireAppAccess(event);
  checkBackupAvailable();
  if (!doc || !validId(doc.id) || !(doc.data instanceof Uint8Array) && !(doc.data instanceof ArrayBuffer) && !ArrayBuffer.isView(doc.data)) throw new Error('Documento inválido.');
  const bytes = doc.data instanceof ArrayBuffer ? new Uint8Array(doc.data) : new Uint8Array(doc.data.buffer, doc.data.byteOffset || 0, doc.data.byteLength);
  if (bytes.byteLength > maxDocumentBytes) throw new Error('O documento excede o limite de 50 MB.');
  await fs.mkdir(docsDir, { recursive: true, mode: 0o700 });
  await fs.chmod(docsDir, 0o700).catch(() => {});
  await writeProtectedBuffer(path.join(docsDir, doc.id + '.bin'), Buffer.from(bytes));
  await writeProtectedText(path.join(docsDir, doc.id + '.json'), JSON.stringify({ name: String(doc.name || 'documento').slice(0, 240), mime: String(doc.mime || 'application/octet-stream').slice(0, 160) }));
  return true;
});
ipcMain.handle('document:read', async (event, id) => {
  requireAppAccess(event);
  if (!validId(id)) throw new Error('Identificador inválido.');
  const [data, meta] = await Promise.all([
    readProtectedBuffer(path.join(docsDir, id + '.bin')),
    readProtectedText(path.join(docsDir, id + '.json'))
  ]);
  return { data: new Uint8Array(data), ...JSON.parse(meta) };
});
ipcMain.handle('document:delete', async (event, id) => {
  requireAppAccess(event);
  checkBackupAvailable();
  if (!validId(id)) throw new Error('Identificador inválido.');
  await Promise.all(['.bin', '.json'].map(ext => fs.rm(path.join(docsDir, id + ext), { force: true })));
  return true;
});

function checkBackupAvailable() {
  if (restoringBackup) throw new Error('Uma restauração está em andamento. Aguarde.');
}
function backupTempPath(label) {
  return path.join(userDataRoot, `.${label}-${process.pid}-${crypto.randomBytes(8).toString('hex')}`);
}
async function listBackupDocuments() {
  let names;
  try { names = await fs.readdir(docsDir); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const ids = new Set();
  for (const name of names) {
    const match = /^([a-zA-Z0-9_-]{1,120})\.(bin|json)$/.exec(name);
    if (!match) continue;
    ids.add(match[1]);
  }
  if (ids.size > 10000) throw new Error('O backup contém documentos demais.');
  const docs = [];
  for (const id of [...ids].sort()) {
    const [bytes, metaRaw] = await Promise.all([
      readProtectedBuffer(path.join(docsDir, `${id}.bin`)), readProtectedText(path.join(docsDir, `${id}.json`))
    ]);
    if (bytes.length > maxDocumentBytes) throw new Error('Um documento excede o limite permitido.');
    let meta;
    try { meta = JSON.parse(metaRaw); } catch { throw new Error('Metadados de documento inválidos.'); }
    if (!meta || typeof meta.name !== 'string' || typeof meta.mime !== 'string') throw new Error('Metadados de documento inválidos.');
    docs.push({ id, size: bytes.length, name: meta.name, mime: meta.mime, bytes });
  }
  return docs;
}
ipcMain.handle('backup:export', async event => {
  requireAppAccess(event);
  checkBackupAvailable();
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Exportar backup', defaultPath: 'backup.gesbackup',
    filters: [{ name: 'Backup da loja', extensions: ['gesbackup'] }]
  });
  if (result.canceled || !result.filePath) return { ok: false, canceled: true };
  try {
    await saveQueue;
    checkBackupAvailable();
    const storeRaw = await readProtectedText(dataFile).catch(error => error.code === 'ENOENT' ? '{}' : Promise.reject(error));
    const store = JSON.parse(storeRaw);
    if (!store || typeof store !== 'object' || Array.isArray(store)) throw new Error('Dados da loja inválidos.');
    const docs = await listBackupDocuments();
    const manifest = Buffer.from(JSON.stringify({ format: 'GESBACKUP', version: 1, store, documents: docs.map(({ id, size, name, mime }) => ({ id, size, name, mime })) }), 'utf8');
    if (manifest.length > maxBackupManifestBytes) throw new Error('Manifesto do backup excede o limite permitido.');
    const total = backupMagic.length + 4 + manifest.length + docs.reduce((n, d) => n + d.size, 0);
    if (total > maxBackupBytes) throw new Error('Backup excede o limite total de 2 GB.');
    const temp = `${result.filePath}.${crypto.randomBytes(8).toString('hex')}.tmp`;
    try {
      const handle = await fs.open(temp, 'wx', 0o600);
      try {
        const head = Buffer.alloc(4); head.writeUInt32BE(manifest.length);
        await handle.write(backupMagic); await handle.write(head); await handle.write(manifest);
        for (const doc of docs) await handle.write(doc.bytes);
        await handle.sync();
      } finally { await handle.close(); }
      await fs.rename(temp, result.filePath);
    } finally { await fs.rm(temp, { force: true }).catch(() => {}); }
    return { ok: true };
  } catch (error) { console.error('Falha ao exportar backup:', error); return { ok: false, message: 'Não foi possível criar o backup.' }; }
});
ipcMain.handle('backup:stage-onboarding', async event => {
  assertPrimary(event);
  checkBackupAvailable();
  const result = await dialog.showOpenDialog(mainWindow, { title: 'Selecionar backup para a configuração inicial', properties: ['openFile'], filters: [{ name: 'Backup integral da loja', extensions: ['gesbackup'] }] });
  if (result.canceled || !result.filePaths?.[0]) return { ok: false, canceled: true };
  pendingBackupImports.set(event.sender.id, result.filePaths[0]);
  return { ok: true, fileName: path.basename(result.filePaths[0]) };
});
ipcMain.handle('backup:clear-staged', event => { assertPrimary(event); pendingBackupImports.delete(event.sender.id); return true; });
ipcMain.handle('backup:import', async event => {
  requireAppAccess(event);
  checkBackupAvailable();
  const stagedPath = pendingBackupImports.get(event.sender.id);
  const result = stagedPath ? { canceled: false, filePaths: [stagedPath] } : await dialog.showOpenDialog(mainWindow, {
    title: 'Importar backup', properties: ['openFile'], filters: [{ name: 'Backup da loja', extensions: ['gesbackup'] }]
  });
  if (result.canceled || !result.filePaths?.[0]) return { ok: false, canceled: true };
  restoringBackup = true;
  const stageData = backupTempPath('backup-store');
  const stageDocs = backupTempPath('backup-docs');
  const oldData = backupTempPath('backup-old-store');
  const oldDocs = backupTempPath('backup-old-docs');
  let movedOldData = false, movedOldDocs = false, installedData = false, installedDocs = false;
  try {
    await saveQueue;
    const file = await fs.open(result.filePaths[0], 'r');
    let storeText, docEntries;
    try {
      const stat = await file.stat();
      if (!stat.isFile() || stat.size > maxBackupBytes || stat.size < backupMagic.length + 4) throw new Error('Arquivo de backup inválido.');
      const readAt = async (length, position) => { const b = Buffer.alloc(length); const { bytesRead } = await file.read(b, 0, length, position); if (bytesRead !== length) throw new Error('Backup truncado.'); return b; };
      if (!(await readAt(backupMagic.length, 0)).equals(backupMagic)) throw new Error('Formato de backup desconhecido.');
      const mlen = (await readAt(4, backupMagic.length)).readUInt32BE(0);
      if (!mlen || mlen > maxBackupManifestBytes) throw new Error('Manifesto inválido.');
      const manifestBytes = await readAt(mlen, backupMagic.length + 4);
      const manifest = JSON.parse(manifestBytes.toString('utf8'));
      if (!manifest || manifest.format !== 'GESBACKUP' || manifest.version !== 1 || !manifest.store || typeof manifest.store !== 'object' || Array.isArray(manifest.store) || !Array.isArray(manifest.documents) || manifest.documents.length > 10000) throw new Error('Estrutura de backup inválida.');
      const seen = new Set(); let offset = backupMagic.length + 4 + mlen; let totalDocs = 0;
      docEntries = [];
      for (const d of manifest.documents) {
        if (!d || !validId(d.id) || seen.has(d.id) || !Number.isSafeInteger(d.size) || d.size < 0 || d.size > maxDocumentBytes || typeof d.name !== 'string' || d.name.length > 240 || typeof d.mime !== 'string' || d.mime.length > 160) throw new Error('Entrada de documento inválida.');
        seen.add(d.id); totalDocs += d.size;
        if (totalDocs > maxBackupBytes || offset + d.size > stat.size) throw new Error('Tamanho de documento inválido ou backup truncado.');
        docEntries.push({ id: d.id, size: d.size, name: d.name, mime: d.mime, offset }); offset += d.size;
      }
      if (offset !== stat.size) throw new Error('O backup contém bytes extras ou está truncado.');
      storeText = JSON.stringify(manifest.store);
      if (Buffer.byteLength(storeText) > 64 * 1024 * 1024) throw new Error('Dados da loja excedem o limite permitido.');
      for (const d of docEntries) d.bytes = await readAt(d.size, d.offset);
    } finally { await file.close(); }
    await fs.mkdir(userDataRoot, { recursive: true, mode: 0o700 });
    await fs.mkdir(stageDocs, { recursive: true, mode: 0o700 });
    await fs.chmod(stageDocs, 0o700).catch(() => {});
    await writeProtectedText(stageData, storeText);
    for (const d of docEntries) {
      await writeProtectedBuffer(path.join(stageDocs, `${d.id}.bin`), d.bytes, { flag: 'wx' });
      await writeProtectedText(path.join(stageDocs, `${d.id}.json`), JSON.stringify({ name: d.name, mime: d.mime }), { flag: 'wx' });
    }
    try { await fs.rename(dataFile, oldData); movedOldData = true; } catch (e) { if (e.code !== 'ENOENT') throw e; }
    try { await fs.rename(docsDir, oldDocs); movedOldDocs = true; } catch (e) { if (e.code !== 'ENOENT') throw e; }
    await fs.rename(stageData, dataFile); installedData = true;
    await fs.rename(stageDocs, docsDir); installedDocs = true;
    await fs.rm(oldData, { force: true }); await fs.rm(oldDocs, { recursive: true, force: true });
    pendingBackupImports.delete(event.sender.id);
    return { ok: true };
  } catch (error) {
    console.error('Falha ao importar backup:', error);
    if (stagedPath) pendingBackupImports.delete(event.sender.id);
    try {
      if (installedData) await fs.rm(dataFile, { force: true });
      if (installedDocs) await fs.rm(docsDir, { recursive: true, force: true });
      if (movedOldData) await fs.rename(oldData, dataFile);
      if (movedOldDocs) await fs.rename(oldDocs, docsDir);
    } catch (rollbackError) { console.error('Falha no rollback do backup:', rollbackError); }
    return { ok: false, message: 'O backup não pôde ser validado ou restaurado; os dados anteriores foram preservados quando possível.' };
  } finally {
    restoringBackup = false;
    await Promise.all([stageData, stageDocs].map(p => fs.rm(p, { recursive: true, force: true }).catch(() => {})));
  }
});

ipcMain.handle('print:current-document', event => {
  requireAppAccess(event);
  return new Promise(resolve => {
    try {
      event.sender.print({ silent: false, printBackground: true }, (success, failureReason) => {
        if (success) return resolve({ ok: true });
        const reason = String(failureReason || '');
        if (/cancel/i.test(reason)) return resolve({ ok: false, canceled: true });
        return resolve({
          ok: false,
          message: reason === 'failed'
            ? 'O sistema não conseguiu enviar o documento à impressora. Verifique a impressora e tente novamente.'
            : reason ? `Falha ao imprimir: ${reason}` : 'O sistema de impressão não confirmou a conclusão.'
        });
      });
    } catch (error) {
      resolve({ ok: false, message: error.message || 'Não foi possível abrir a impressão.' });
    }
  });
});

ipcMain.handle('manual:download', async event => {
  requireAppAccess(event);
  try {
    const sourcePath = path.join(__dirname, 'docs', 'manual-usuario-2.6.22.pdf');
    const stat = await fs.stat(sourcePath);
    if (!stat.isFile() || stat.size < 1000 || stat.size > 50 * 1024 * 1024) throw new Error('O arquivo do manual está ausente ou tem tamanho inválido.');
    const pdf = await fs.readFile(sourcePath);
    if (pdf.subarray(0, 5).toString('ascii') !== '%PDF-') throw new Error('O manual incluído no aplicativo não é um PDF válido.');
    const destination = await dialog.showSaveDialog(mainWindow, {
      title: 'Salvar manual do Gestão de Estoque Simples',
      defaultPath: 'Manual-Gestao-de-Estoque-Simples-2.6.22.pdf',
      filters: [{ name: 'Documento PDF', extensions: ['pdf'] }]
    });
    requireAppAccess(event);
    if (destination.canceled || !destination.filePath) return { ok: false, canceled: true };
    await fs.writeFile(destination.filePath, pdf, { mode: 0o600, flag: 'w' });
    return { ok: true, path: destination.filePath };
  } catch (error) {
    console.error('Falha ao salvar manual:', error);
    return { ok: false, message: error.message || 'Não foi possível salvar o manual.' };
  }
});

function escapeReceiptText(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function buildReceiptHtml(input, widthMm, template) {
  const money = amount => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(amount) || 0);
  const rows = input.items.map(item => `<div class="item"><div class="item-name">${escapeReceiptText(item.name)}</div><div class="item-line"><span>${item.qty} x ${money(item.price)}</span><b>${money(item.qty * item.price)}</b></div></div>`).join('');
  const discount = Number(input.discount) || 0;
  const compact = template === 'compact';
  const detailed = template === 'detailed';
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comprovante de venda</title><style>
    *{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#111;font-family:"Courier New",monospace;font-size:${compact ? 10 : detailed ? 12 : 11}px;line-height:1.38}body{width:${widthMm}mm;padding:${compact ? 2.2 : 3}mm;margin:0 auto}.receipt{text-align:left}.center{text-align:center}.store{font-size:${detailed ? 17 : compact ? 13 : 15}px;font-weight:900;letter-spacing:.02em;overflow-wrap:anywhere}.subtitle{font-size:9px;letter-spacing:.11em;margin-top:2mm}.rule{border:0;border-top:1px dashed #111;margin:3mm 0}.meta{display:flex;justify-content:space-between;gap:4px}.item{padding:1.4mm 0;border-bottom:1px dotted #aaa}.item-name{font-weight:700;overflow-wrap:anywhere}.item-line{display:flex;justify-content:space-between;gap:4px;margin-top:1px}.totals{margin-top:2mm}.total{font-size:${detailed ? 15 : 14}px;font-weight:900;border-top:1px solid #111;margin-top:2mm;padding-top:2mm}.foot{font-size:8px;line-height:1.35}.badge{border:1px solid #111;display:inline-block;padding:1mm 2mm;font-weight:bold;margin-top:2mm}.spacer{height:3mm}
  </style><body><article class="receipt"><header class="center"><div class="store">${escapeReceiptText(input.storeName)}</div><div class="subtitle">COMPROVANTE DE VENDA</div></header><hr class="rule"><div class="meta"><span>Nº ${escapeReceiptText(input.saleNumber)}</span><span>${escapeReceiptText(input.date)}</span></div><div class="meta"><span>Hora</span><span>${escapeReceiptText(input.time)}</span></div><div class="meta"><span>Cliente</span><span>${escapeReceiptText(input.customerName || 'Consumidor')}</span></div><div class="meta"><span>Pagamento</span><span>${escapeReceiptText(input.payment)}</span></div><hr class="rule"><div class="center"><b>ITENS DA COMPRA</b></div><div class="spacer"></div>${rows}<section class="totals">${discount > 0 ? `<div class="meta"><span>Desconto</span><span>- ${money(discount)}</span></div>` : ''}<div class="meta total"><span>TOTAL</span><span>${money(input.total)}</span></div>${input.payment === 'Dinheiro' ? `<div class="meta"><span>Recebido</span><span>${money(input.received)}</span></div><div class="meta"><span>Troco</span><span>${money(input.change)}</span></div>` : ''}</section><hr class="rule"><div class="center"><div class="badge">${input.cancelled ? 'VENDA CANCELADA' : 'PAGO'}</div><p class="foot">${detailed ? 'Obrigado pela preferência. Guarde este comprovante para conferência.' : 'Obrigado pela preferência!'}</p><p class="foot"><b>COMPROVANTE NÃO FISCAL</b><br>Não substitui nota fiscal ou documento fiscal oficial.</p></div></article></body></html>`;
}
ipcMain.handle('receipt:export', async (event, payload = {}) => {
  requireAppAccess(event);
  try {
    if (!payload || typeof payload !== 'object' || !['pdf', 'png'].includes(payload.format) || !['classic', 'compact', 'detailed'].includes(payload.template)) throw new Error('Opções de exportação inválidas.');
    const storeName = String(payload.storeName || '').trim().slice(0, 100);
    const saleNumber = String(payload.saleNumber || '').trim().slice(0, 64);
    const customerName = String(payload.customerName || 'Consumidor').trim().slice(0, 120);
    const payment = String(payload.payment || '').trim().slice(0, 60);
    const date = String(payload.date || '').slice(0, 32), time = String(payload.time || '').slice(0, 24);
    const items = Array.isArray(payload.items) ? payload.items : [];
    if (!storeName || !saleNumber || !payment || !items.length || items.length > 150) throw new Error('Dados da venda inválidos para o comprovante.');
    const normalizedItems = items.map(item => {
      const qty = Number(item.qty), price = Number(item.price);
      if (!item || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 180 || !Number.isSafeInteger(qty) || qty < 1 || qty > 100000 || !Number.isFinite(price) || price < 0 || price > 1e9) throw new Error('Item inválido no comprovante.');
      return { name: item.name.trim(), qty, price };
    });
    const receipt = { storeName, saleNumber, customerName, payment, date, time, items: normalizedItems,
      discount: Math.max(0, Math.min(1e9, Number(payload.discount) || 0)), total: Math.max(0, Math.min(1e9, Number(payload.total) || 0)),
      received: Math.max(0, Math.min(1e9, Number(payload.received) || 0)), change: Math.max(0, Math.min(1e9, Number(payload.change) || 0)), cancelled: Boolean(payload.cancelled) };
    const widthMm = payload.template === 'compact' ? 58 : 80;
    const html = buildReceiptHtml(receipt, widthMm, payload.template);
    const extension = payload.format;
    const safeSaleId = saleNumber.replace(/[^a-zA-Z0-9_-]/g, '_').slice(-48);
    const filename = `Comprovante-${safeSaleId}.${extension}`;
    const destination = await dialog.showSaveDialog(mainWindow, { title: `Salvar comprovante em ${extension.toUpperCase()}`, defaultPath: filename, filters: [{ name: extension.toUpperCase(), extensions: [extension] }] });
    if (destination.canceled || !destination.filePath) return { ok: false, canceled: true };
    const printWindow = new BrowserWindow({ show: false, width: 640, height: 1200, frame: false, backgroundColor: '#ffffff', webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
    try {
      await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      if (payload.format === 'pdf') {
        const contentHeightPx = await printWindow.webContents.executeJavaScript('Math.ceil(document.documentElement.scrollHeight)');
        const pageHeightMm = Math.max(140, Math.min(1200, Math.ceil(contentHeightPx * 25.4 / 96)));
        const pdf = await printWindow.webContents.printToPDF({ printBackground: true, margins: { top: 0, bottom: 0, left: 0, right: 0 }, pageSize: { width: widthMm / 25.4, height: pageHeightMm / 25.4 } });
        await fs.writeFile(destination.filePath, pdf, { mode: 0o600 });
      } else {
        const contentHeight = await printWindow.webContents.executeJavaScript('Math.ceil(document.documentElement.scrollHeight)');
        const cssWidth = Math.ceil(widthMm * 96 / 25.4);
        const pixelHeight = Math.max(500, Math.min(14000, contentHeight + 48));
        printWindow.setSize(cssWidth * 2, pixelHeight * 2);
        printWindow.webContents.setZoomFactor(2);
        await new Promise(resolve => setTimeout(resolve, 150));
        const image = await printWindow.webContents.capturePage();
        const png = image.toPNG();
        if (png.length < 100 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('A imagem PNG não pôde ser renderizada.');
        await fs.writeFile(destination.filePath, png, { mode: 0o600 });
      }
    } finally { if (!printWindow.isDestroyed()) printWindow.destroy(); }
    return { ok: true, path: destination.filePath };
  } catch (error) { console.error('Falha ao exportar comprovante:', error); return { ok: false, message: error.message || 'Não foi possível exportar o comprovante.' }; }
});
function reportEscape(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function reportDay(value) {
  const text = String(value ?? '');
  let match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (match) { const day = `${match[1]}-${match[2]}-${match[3]}`, date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])); return date.getUTCFullYear() === +match[1] && date.getUTCMonth() === +match[2] - 1 && date.getUTCDate() === +match[3] ? day : ''; }
  match = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(text);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  return '';
}
function reportMoney(value) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0); }
function buildSalesReportHtml(input) {
  const esc = reportEscape, money = reportMoney, fmtDay = value => { const d=reportDay(value); return d ? `${d.slice(8,10)}/${d.slice(5,7)}/${d.slice(0,4)}` : '—'; };
  const summary = input.summary, daily = input.daily, products = input.products, payments = input.payments, sales = input.sales;
  const summaryHtml = [['Vendas', summary.count], ['Faturamento', money(summary.revenue)], ['Lucro bruto estimado', money(summary.profit)], ['Unidades', summary.units]].map(([label,value])=>`<div class="metric"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`).join('');
  const table = (headers, rows, empty) => `<table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="empty">${esc(empty)}</td></tr>`}</tbody></table>`;
  const dailyHtml = table(['Data','Vendas','Faturamento'],daily.map(x=>[fmtDay(x.day),x.count,money(x.revenue)]),'Sem vendas no intervalo.');
  const productHtml = table(['Produto','Unidades','Total vendido'],products.map(x=>[x.name,x.units,money(x.revenue)]),'Sem itens vendidos no intervalo.');
  const paymentHtml = table(['Forma de pagamento','Vendas','Total'],payments.map(x=>[x.name,x.count,money(x.revenue)]),'Sem pagamentos no intervalo.');
  const saleHtml = sales.length ? sales.map(s=>`<section class="sale"><h3>Venda ${esc(s.id)} <span>${fmtDay(s.day)}</span></h3><p><b>Cliente:</b> ${esc(s.customer)} &nbsp; <b>Pagamento:</b> ${esc(s.payment)} &nbsp; <b>Total:</b> ${money(s.total)} &nbsp; <b>Lucro estimado:</b> ${money(s.profit)}</p>${table(['Item','Qtd.','Preço unitário','Subtotal'],s.items.map(i=>[i.name,i.qty,money(i.price),money(i.qty*i.price)]),'Nenhum item registrado.')}</section>`).join('') : '<p class="empty">Nenhuma venda encontrada neste intervalo de datas.</p>';
  const period = `${fmtDay(input.from)} a ${fmtDay(input.to)}`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório de vendas</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10pt/1.45 Arial,sans-serif;color:#1e2d3b;margin:0;background:#fff}.sheet{width:100%;max-width:1100px;margin:auto}.brand{border-bottom:3px solid #167c80;padding:0 0 12px;margin-bottom:15px}.brand small{color:#167c80;font-weight:bold;letter-spacing:.13em;text-transform:uppercase}.brand h1{font-size:21pt;margin:5px 0}.brand p{color:#657486;margin:0}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:15px 0}.metric{border:1px solid #dce5e9;border-radius:7px;padding:10px}.metric small{display:block;color:#647487;font-size:8pt}.metric strong{display:block;margin-top:4px;font-size:12pt;overflow-wrap:anywhere}.section{margin:18px 0}.section h2{font-size:13pt;color:#176e72;border-bottom:1px solid #dae4e8;padding-bottom:5px;margin:0 0 8px}table{width:100%;border-collapse:collapse;font-size:9pt;margin:7px 0 14px;table-layout:auto}th,td{border:1px solid #dce3e8;text-align:left;padding:6px;overflow-wrap:anywhere}th{background:#edf4f5;color:#173e4b}tr{page-break-inside:avoid}.sale{border:1px solid #dce5e9;border-radius:7px;padding:8px;margin:10px 0;page-break-inside:avoid}.sale h3{font-size:10pt;margin:0 0 4px;color:#176e72}.sale h3 span{float:right;color:#617181;font-weight:normal}.sale p{margin:3px 0 7px;font-size:9pt}.sale table{font-size:8pt;margin:5px 0}.empty{color:#6b7886;text-align:center;padding:12px}.foot{border-top:1px solid #dce3e8;margin-top:20px;padding-top:8px;color:#667382;font-size:8pt}.WordSection1{page-break-after:auto}</style></head><body><main class="sheet"><header class="brand"><small>Gestão de Estoque Simples · Relatório detalhado</small><h1>${esc(input.store)}</h1><p>Período: ${period} &nbsp; · &nbsp; Emitido em ${esc(input.generated)}</p></header><section class="metrics">${summaryHtml}</section><section class="section"><h2>Vendas por dia</h2>${dailyHtml}</section><section class="section"><h2>Produtos mais vendidos</h2>${productHtml}</section><section class="section"><h2>Vendas por forma de pagamento</h2>${paymentHtml}</section><section class="section"><h2>Detalhamento das vendas</h2>${saleHtml}</section><footer class="foot">Relatório gerencial baseado nos registros ativos do aplicativo. Lucro bruto é estimado conforme os dados cadastrados e não substitui escrituração contábil ou documento fiscal.</footer></main></body></html>`;
 }
async function buildSalesReportDocx(input) {
  const { summary, daily, products, payments, sales } = input;
  const heading = (text, level=HeadingLevel.HEADING_1) => new Paragraph({ text, heading: level, spacing: { before: 220, after: 100 } });
  const para = (text, options={}) => new Paragraph({ children: [new TextRun({ text: String(text ?? ''), ...options })], spacing: { after: 70 } });
  const makeTable = (headers, rows) => {
    const cell = (text, isHeader=false) => new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: String(text ?? ''), bold: isHeader, color: isHeader ? 'FFFFFF' : '243747', size: 18 })], spacing: { before: 30, after: 30 } })],
      shading: isHeader ? { fill: '167C80', type: ShadingType.CLEAR } : undefined,
      margins: { top: 70, bottom: 70, left: 90, right: 90 }
    });
    const allRows = [new TableRow({ tableHeader: true, children: headers.map(value=>cell(value,true)) }),
      ...(rows.length ? rows.map(row=>new TableRow({ children: row.map(value=>cell(value)) })) : [new TableRow({ children: headers.map((_,index)=>cell(index===0?'Nenhum registro no intervalo.':'')) })])];
    return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: headers.map(()=>Math.floor(9000/headers.length)), rows: allRows });
  };
  const fmtDay = value => { const day=reportDay(value); return day ? `${day.slice(8,10)}/${day.slice(5,7)}/${day.slice(0,4)}` : '—'; };
  const money = reportMoney;
  const children = [
    new Paragraph({ children:[new TextRun({text:'GESTÃO DE ESTOQUE SIMPLES',bold:true,color:'167C80',allCaps:true,size:20})],spacing:{after:80} }),
    new Paragraph({ text: String(input.store || 'Minha loja'), heading: HeadingLevel.TITLE, spacing:{after:100} }),
    para('RELATÓRIO DETALHADO DE VENDAS', {bold:true,color:'167C80',size:22}),
    para(`Período: ${fmtDay(input.from)} a ${fmtDay(input.to)} · Emitido em ${input.generated}`, {color:'637487',size:18}),
    heading('Resumo do período'),
    makeTable(['Indicador','Resultado'],[['Vendas registradas',String(summary.count)],['Faturamento',money(summary.revenue)],['Lucro bruto estimado',money(summary.profit)],['Unidades vendidas',String(summary.units)]]),
    heading('Vendas por dia'),
    makeTable(['Data','Vendas','Faturamento'],daily.map(x=>[fmtDay(x.day),String(x.count),money(x.revenue)])),
    heading('Produtos mais vendidos'),
    makeTable(['Produto','Unidades','Total vendido'],products.map(x=>[x.name,String(x.units),money(x.revenue)])),
    heading('Vendas por forma de pagamento'),
    makeTable(['Forma de pagamento','Vendas','Total'],payments.map(x=>[x.name,String(x.count),money(x.revenue)])),
    heading('Detalhamento das vendas')
  ];
  if (!sales.length) children.push(para('Nenhuma venda encontrada neste intervalo de datas.',{color:'637487'}));
  for (const sale of sales) {
    children.push(new Paragraph({children:[new TextRun({text:`Venda ${sale.id} · ${fmtDay(sale.day)}`,bold:true,color:'167C80',size:20})],spacing:{before:180,after:65}}));
    children.push(para(`Cliente: ${sale.customer} · Pagamento: ${sale.payment} · Total: ${money(sale.total)} · Lucro estimado: ${money(sale.profit)}`,{size:18}));
    children.push(makeTable(['Item','Qtd.','Preço unitário','Subtotal'],sale.items.map(item=>[item.name,String(item.qty),money(item.price),money(item.qty*item.price)])));
  }
  children.push(new Paragraph({children:[new TextRun({text:'Relatório gerencial baseado nos registros ativos do aplicativo. O lucro bruto é estimado conforme os dados cadastrados e não substitui escrituração contábil ou documento fiscal.',color:'637487',size:16})],spacing:{before:220}}));
  const document = new Document({ creator: APP_NAME, title: `Relatório detalhado · ${input.store}`, description: 'Relatório detalhado de vendas por intervalo de datas', sections: [{ properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } }, children }] });
  return Packer.toBuffer(document);
}
ipcMain.handle('report:export'
, async (event, payload = {}) => {
  requireAppAccess(event);
  let reportWindow;
  try {
    if (!payload || !['pdf','word','png'].includes(payload.format) || !payload.report || typeof payload.report !== 'object') throw new Error('Opções inválidas para exportar o relatório.');
    const r = payload.report, dayPattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!dayPattern.test(r.from || '') || !dayPattern.test(r.to || '') || reportDay(r.from)!==r.from || reportDay(r.to)!==r.to || r.from > r.to) throw new Error('Intervalo de datas inválido.');
    if (!Array.isArray(r.sales) || r.sales.length > 10000) throw new Error('O relatório excede o limite de 10.000 vendas por exportação.');
    const sales=[];
    for (const source of r.sales) {
      if (!source || !Array.isArray(source.items) || source.items.length > 200) throw new Error('Dados de venda inválidos no relatório.');
      const day=reportDay(source.day);
      if (!day || day<r.from || day>r.to || source.cancelled) continue;
      const total=Number(source.total), profit=Number(source.profit);
      if (!Number.isFinite(total)||!Number.isFinite(profit)||total<0||total>1e12||Math.abs(profit)>1e12) throw new Error('Valores inválidos em uma venda.');
      const items=source.items.map(i=>{const qty=Number(i.qty),price=Number(i.price); if(!i||typeof i.name!=='string'||i.name.length>200||!Number.isFinite(qty)||qty<0||qty>1e8||!Number.isFinite(price)||price<0||price>1e12)throw new Error('Item inválido no relatório.'); return {name:i.name,qty,price};});
      sales.push({day,id:String(source.id||'—').slice(0,100),customer:String(source.customer||'Consumidor').slice(0,200),payment:String(source.payment||'Não informado').slice(0,100),total,profit,items});
    }
    const summary={count:sales.length,revenue:sales.reduce((a,s)=>a+s.total,0),profit:sales.reduce((a,s)=>a+s.profit,0),units:sales.reduce((a,s)=>a+s.items.reduce((n,i)=>n+i.qty,0),0)};
    const byDay=new Map(),byProduct=new Map(),byPayment=new Map();
    for(const sale of sales){let d=byDay.get(sale.day)||{day:sale.day,count:0,revenue:0};d.count++;d.revenue+=sale.total;byDay.set(sale.day,d);let p=byPayment.get(sale.payment)||{name:sale.payment,count:0,revenue:0};p.count++;p.revenue+=sale.total;byPayment.set(sale.payment,p);for(const item of sale.items){let x=byProduct.get(item.name)||{name:item.name,units:0,revenue:0};x.units+=item.qty;x.revenue+=item.qty*item.price;byProduct.set(item.name,x)}}
    const report={store:String(r.store||'Minha loja').slice(0,160),from:r.from,to:r.to,generated:new Date().toLocaleString('pt-BR'),summary,daily:[...byDay.values()].sort((a,b)=>a.day.localeCompare(b.day)),products:[...byProduct.values()].sort((a,b)=>b.units-a.units).slice(0,100),payments:[...byPayment.values()].sort((a,b)=>b.revenue-a.revenue),sales};
    const html=buildSalesReportHtml(report);
    if(Buffer.byteLength(html,'utf8')>25*1024*1024) throw new Error('O relatório ficou grande demais para exportar (limite de 25 MB).');
    const from=r.from.replaceAll('-',''),to=r.to.replaceAll('-','');
    const ext=payload.format==='word'?'docx':payload.format;
    const filename=`Relatorio-detalhado-${from}-a-${to}.${ext}`;
    const filter=payload.format==='word'?{name:'Documento do Word (.docx)',extensions:['docx']}:{name:payload.format.toUpperCase(),extensions:[payload.format]};
    const destination=await dialog.showSaveDialog(mainWindow,{title:`Salvar relatório ${payload.format==='word'?'Word':payload.format.toUpperCase()}`,defaultPath:filename,filters:[filter]});
    if(destination.canceled||!destination.filePath)return {ok:false,canceled:true};
    if(payload.format==='word') {const docx=await buildSalesReportDocx(report);if(docx.length<100||docx.subarray(0,4).toString('hex')!=='504b0304')throw new Error('O documento Word não pôde ser criado.');await fs.writeFile(destination.filePath,docx,{mode:0o600});}
    else {
      reportWindow=new BrowserWindow({show:false,width:1200,height:900,frame:false,backgroundColor:'#ffffff',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
      await reportWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      if(payload.format==='pdf') {const pdf=await reportWindow.webContents.printToPDF({printBackground:true,pageSize:'A4',margins:{top:0.45,bottom:0.45,left:0.45,right:0.45}});if(pdf.length<100||pdf.subarray(0,5).toString()!=='%PDF-')throw new Error('O PDF não pôde ser renderizado.');await fs.writeFile(destination.filePath,pdf,{mode:0o600});}
      else {const height=await reportWindow.webContents.executeJavaScript('Math.ceil(document.documentElement.scrollHeight)');if(!Number.isFinite(height)||height<1||height>14000)throw new Error('Este relatório ultrapassa o tamanho máximo de uma imagem PNG. Use PDF ou Word para exportar relatórios extensos.');reportWindow.setSize(1200,Math.max(700,height));await new Promise(resolve=>setTimeout(resolve,120));const image=await reportWindow.webContents.capturePage({x:0,y:0,width:1200,height});const png=image.toPNG();if(png.length<100||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw new Error('A imagem PNG não pôde ser renderizada.');await fs.writeFile(destination.filePath,png,{mode:0o600});}
    }
    return {ok:true,path:destination.filePath,format:payload.format};
  } catch(error){console.error('Falha ao exportar relatório:',error);return {ok:false,message:error.message||'Não foi possível exportar o relatório.'};}
  finally{if(reportWindow&&!reportWindow.isDestroyed())reportWindow.destroy();}
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1380, height: 920, minWidth: 1040, minHeight: 700, frame: false, show: false,
    title: APP_NAME, backgroundColor: '#f3f6fb', icon: app.isPackaged ? path.join(process.resourcesPath, 'app.ico') : path.join(__dirname, 'assets', 'app.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true,
      allowRunningInsecureContent: false, webviewTag: false, devTools: !app.isPackaged
    }
  });
  mainWindow = win;
  win.on('minimize', () => { if (!win.webContents.isDestroyed()) win.webContents.send('window:visibility', 'minimized'); });
  win.on('restore', () => { if (!win.webContents.isDestroyed()) win.webContents.send('window:visibility', 'restored'); });
  win.on('closed', () => { if (mainWindow === win) mainWindow = null; });
  win.webContents.on('will-navigate', (event, url) => { if (url !== appDocumentUrl) event.preventDefault(); });
  win.webContents.on('will-redirect', (event, url) => { if (url !== appDocumentUrl) event.preventDefault(); });
  win.webContents.on('will-attach-webview', event => event.preventDefault());
  win.once('ready-to-show', () => {
    if (win.isDestroyed()) return;
    win.show();
    win.focus();
    win.webContents.focus();
  });
  win.loadFile(appDocumentPath);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === projectRepositoryUrl) void shell.openExternal(projectRepositoryUrl).catch(() => {});
    return { action: 'deny' };
  });
}
app.whenReady().then(async () => {
  await initializeStorage();
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('before-quit', event => {
  if (pendingSaves > 0 && !waitingToQuit) {
    event.preventDefault();
    waitingToQuit = true;
    saveQueue.finally(() => { waitingToQuit = false; app.quit(); });
  }
});
