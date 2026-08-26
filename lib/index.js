/**
 * dsh-plugin-manager — host 端
 * 插件管理：清单 / 独立启停 / 卸载 / 更新 / GitHub 安装 / AI 自动分类（记录复用） /
 * AI 增量简介 / 损坏修复（严格核对）/ 界面翻译 / 插件市场（GitHub 无限滚动）。
 */
import { BlockAssembler, createUserMessage } from '@deepseek-ai/dsh-llm';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { resolveProfileDir, readProfileManifest } from '@deepseek-ai/dsh-app-boot';
import { execFile } from 'node:child_process';
import { readFile, writeFile, readdir, rename, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import https from 'node:https';
export const name = '@dsh-external/dsh-plugin-manager';
export const inject = ['webServer', 'llm'];
const PKG = '@dsh-external/dsh-plugin-manager';
const API = '/@dsh-external/dsh-plugin-manager/api';
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
            try {
                resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
            }
            catch {
                reject(new Error('invalid JSON body'));
            }
        });
        req.on('error', reject);
    });
}
function send(res, status, obj) {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(obj ?? { ok: true }));
}
function safeExec(cmd, args, timeoutMs = 180000, env) {
    return new Promise((resolve) => {
        execFile(cmd, args, { maxBuffer: 8 * 1024 * 1024, windowsHide: true, timeout: timeoutMs, ...(env ? { env: { ...process.env, ...env } } : {}) }, (e, _stdout, stderr) => {
            if (e)
                return resolve({ ok: false, code: e.code, message: String(stderr || e.message) });
            resolve({ ok: true, message: '' });
        });
    });
}
/** 从进程 cwd 向上定位 DSH 的 bin.js(不依赖 npx/PATH,DSH 进程内可靠)。 */
function resolveDshBin() {
    let dir = process.cwd();
    for (let i = 0; i < 6; i++) {
        const cand = join(dir, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js');
        try {
            if (existsSync(cand))
                return cand;
        }
        catch { /* ignore */ }
        const parent = dirname(dir);
        if (parent === dir)
            break;
        dir = parent;
    }
    return null;
}
/** 执行 dsh 子命令:优先 node <bin.js>(免 PATH),fallback 到 npx dsh。官方失败后带 git 镜像重试。 */
function spawnDsh(args, useMirror = false) {
    const bin = resolveDshBin();
    const gitMirrorEnv = {
        GIT_CONFIG_COUNT: '1',
        GIT_CONFIG_KEY_0: 'url.https://ghfast.top/https://github.com/.insteadOf',
        GIT_CONFIG_VALUE_0: 'https://github.com/',
    };
    if (bin)
        return safeExec(process.execPath, [bin, ...args], 180000, useMirror ? gitMirrorEnv : undefined);
    const win32 = process.platform === 'win32';
    return safeExec(win32 ? 'npx' : 'dsh', win32 ? ['dsh', ...args] : args, 180000, useMirror ? gitMirrorEnv : undefined);
}
/** 安装(GitHub 源):先官方,失败/超时后用 git 镜像重试一次。 */
async function installWithMirror(args) {
    let r = await spawnDsh(args);
    if (!r.ok) {
        const r2 = await spawnDsh(args, true);
        if (r2.ok)
            r = r2;
        else
            r = { ok: false, code: r.code, message: r.message + (r2.message ? ' | 镜像重试: ' + r2.message : '') };
    }
    return r;
}
/** 发起一次 LLM 文本补全，返回纯文本(支持超时)。 */
async function llmText(ctx, opts) {
    const messages = [createUserMessage({ content: [{ type: 'text', text: opts.text }], source: { kind: 'plugin', plugin: PKG } })];
    const streamOpts = { provider: opts.provider, model: opts.model, messages, system: opts.system, maxTokens: opts.maxTokens ?? 1024, purpose: opts.purpose };
    if (opts.timeoutMs)
        streamOpts.signal = AbortSignal.timeout(opts.timeoutMs);
    const stream = ctx.llm.stream(streamOpts);
    const assembler = new BlockAssembler();
    for await (const chunk of stream)
        assembler.push(chunk);
    const blocks = assembler.blocks() ?? [];
    return blocks.filter((b) => b.type === 'text').map((b) => b.text ?? '').join('').trim();
}
function profileDir(profileName = 'web') {
    return resolveProfileDir(profileName, resolveDshHome());
}
function readProfile(profileName = 'web') {
    const dir = profileDir(profileName);
    const manifest = readProfileManifest('dsh', dir) ?? {};
    return { dir, manifest, bundles: [...(manifest?.dsh?.profile?.bundles ?? [])], deps: manifest?.dependencies ?? {} };
}
function resolveDepTarget(t) {
    if (!t)
        return null;
    const s = String(t);
    if (s.startsWith('link:'))
        return s.slice(5);
    if (s.startsWith('file:'))
        return s.slice(5);
    return null;
}
function pluginInventory() {
    const profile = readProfile();
    const plugins = profile.bundles.map((pkg) => ({
        id: pkg, pkg, source: 'bundle', enabled: true, installed: true,
        local: !!resolveDepTarget(profile.deps[pkg]), dir: resolveDepTarget(profile.deps[pkg]) ?? pkg,
    }));
    return { profile, plugins, dshHome: resolveDshHome() };
}
/** 读插件本地 package.json,提取版本号与 GitHub 仓库。 */
async function pkgMeta(dir, pkg) {
    const candidates = [];
    if (dir)
        candidates.push(join(dir, 'package.json'));
    else {
        const parts = pkg.split('/');
        const base = join(profileDir(), 'node_modules');
        candidates.push(join(base, ...parts, 'package.json'));
        candidates.push(join(base, '.pnpm', `node_modules`, ...parts, 'package.json'));
    }
    for (const file of candidates) {
        try {
            const p = JSON.parse(await readFile(file, 'utf8'));
            let repo = null;
            const raw = typeof p.repository === 'string' ? p.repository : p.repository?.url;
            if (raw) {
                const m = /github\.com[:/]([^/]+)\/([^/.]+)/.exec(raw);
                if (m)
                    repo = m[1] + '/' + m[2];
            }
            return { version: p.version ?? '', repo, name: p.name ?? pkg };
        }
        catch { /* try next */ }
    }
    return { version: '', repo: null, name: pkg };
}
/** 简单语义版本比较:返回 1(a 新)/ -1(b 新)/ 0(相同)。 */
function compareVersions(a, b) {
    const pa = String(a).replace(/^v/, '').split(/[.\-+]/).map((n) => Number.parseInt(n, 10) || 0);
    const pb = String(b).replace(/^v/, '').split(/[.\-+]/).map((n) => Number.parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const x = pa[i] ?? 0;
        const y = pb[i] ?? 0;
        if (x > y)
            return 1;
        if (x < y)
            return -1;
    }
    return 0;
}
/** 通过 raw.githubusercontent HEAD 读取仓库默认分支的 package.json(代理失败自动直连)。 */
async function remotePkgVersion(repo) {
    const u = `https://raw.githubusercontent.com/${repo}/HEAD/package.json`;
    const headers = { 'user-agent': 'dsh-plugin-manager' };
    const fetched = await githubFetch(u, headers, 8000, 20000);
    if (!fetched || fetched.status < 200 || fetched.status >= 300)
        return '';
    try {
        return JSON.parse(fetched.body).version ?? '';
    }
    catch {
        return '';
    }
}
/** 拉取 npm registry 上某包的最新版本(代理失败自动直连)。 */
async function npmLatestVersion(pkg) {
    const u = `https://registry.npmjs.org/${pkg}/latest`;
    const headers = { 'user-agent': 'dsh-plugin-manager' };
    const tryParse = (body) => { try {
        return JSON.parse(body).version ?? '';
    }
    catch {
        return '';
    } };
    try {
        const res = await fetch(u, { headers });
        if (res.ok) {
            const v = tryParse(await res.text());
            if (v)
                return v;
        }
    }
    catch { /* fallthrough */ }
    try {
        const direct = await directGet(u, headers, 8000);
        if (direct.status >= 200 && direct.status < 300) {
            const v = tryParse(direct.body);
            if (v)
                return v;
        }
    }
    catch { /* ignore */ }
    return '';
}
/** 判断依赖是否 npm 源(版本号/latest 形式)。 */
function isNpmDep(depSpec) {
    return depSpec === 'latest' || /^[\^~]?[0-9]/.test(depSpec);
}
/** 读取预设来源标记。 */
async function presetSource(id) {
    try {
        const s = JSON.parse(await readFile(join(resolveDshHome(), '.agent-presets', id, 'dpm.source.json'), 'utf8'));
        if (typeof s?.repo === 'string' && s.repo)
            return { repo: s.repo, commit: typeof s.commit === 'string' ? s.commit : undefined, version: typeof s.version === 'string' ? s.version : undefined };
    }
    catch { /* 无标记 */ }
    return null;
}
/** 写预设来源标记。 */
async function writePresetSource(id, data) {
    await writeFile(join(resolveDshHome(), '.agent-presets', id, 'dpm.source.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
}
/** 拉取 GitHub 仓库默认分支最新 commit sha。 */
async function remoteHeadCommit(repo) {
    const u = `https://api.github.com/repos/${repo}/commits?per_page=1`;
    const headers = { accept: 'application/vnd.github+json', 'user-agent': 'dsh-plugin-manager' };
    let data = [];
    const fetched = await githubFetch(u, headers, 8000, 20000);
    if (fetched && fetched.status >= 200 && fetched.status < 300) {
        try {
            data = JSON.parse(fetched.body);
        }
        catch {
            data = [];
        }
    }
    return data[0]?.sha ?? '';
}
/** 从 GitHub 仓库按 ref 拉取预设文件(候选路径:根 / preset / preset/preset / preset/<repo>)。 */
async function fetchPresetFiles(repo, ref) {
    const repoName = repo.split('/').pop() ?? '';
    // 枚举 preset/ 下的子目录(预设目录名不一定等于仓库名,如 dsh-router-standard → preset/router-standard/)
    let subdirs = [];
    try {
        const apiUrl = `https://api.github.com/repos/${repo}/contents/preset`;
        const apiHeaders = { accept: 'application/vnd.github+json', 'user-agent': 'dsh-plugin-manager' };
        let data = [];
        const fetched = await githubFetch(apiUrl, apiHeaders, 6000, 15000);
        if (fetched && fetched.status === 200) {
            try {
                data = JSON.parse(fetched.body);
            }
            catch {
                data = [];
            }
        }
        subdirs = (Array.isArray(data) ? data : []).filter((x) => x?.type === 'dir').map((x) => x.name ?? '');
    }
    catch { /* 枚举失败用常见路径 */ }
    const candidates = ['', 'preset/', 'preset/preset/', `preset/${repoName}/`, ...subdirs.map((s) => `preset/${s}/`)];
    const wanted = ['preset.yml', 'agent.cordis.yml'];
    const headers = { 'user-agent': 'dsh-plugin-manager' };
    for (const base of candidates) {
        const files = [];
        let ok = 0;
        for (const w of wanted) {
            const u = `https://raw.githubusercontent.com/${repo}/${ref}/${base}${w}`;
            const fetched = await githubFetch(u, headers, 8000, 20000);
            if (!fetched || fetched.status < 200 || fetched.status >= 300)
                break;
            const body = fetched.body;
            files.push({ name: w, content: Buffer.from(body, 'utf8').toString('base64') });
            ok++;
        }
        if (ok === wanted.length) {
            // 附带同目录全部 .mjs/.yml 文件:上游可能多版本并存(如 router-bootstrap-v1/v5/v8.mjs),
            // agent.cordis.yml 引用的版本必须齐全,否则预设挂载失败(Cannot find module)
            let extras = [];
            try {
                const apiUrl = `https://api.github.com/repos/${repo}/contents/${base.replace(/\/?$/, '')}`;
                const apiHeaders = { accept: 'application/vnd.github+json', 'user-agent': 'dsh-plugin-manager' };
                const fetched = await githubFetch(apiUrl, apiHeaders, 6000, 15000);
                if (fetched && fetched.status === 200) {
                    const data = JSON.parse(fetched.body);
                    extras = (Array.isArray(data) ? data : []).filter((x) => x?.type === 'file' && /\.(mjs|ya?ml)$/.test(x.name ?? '')).map((x) => x.name ?? '').filter((n) => !wanted.includes(n));
                }
            }
            catch { /* 枚举失败回退硬编码 */ }
            if (!extras.length)
                extras = ['router-bootstrap.mjs', 'router-core.mjs'];
            for (const extra of extras) {
                const u = `https://raw.githubusercontent.com/${repo}/${ref}/${base}${extra}`;
                const fetched = await githubFetch(u, headers, 8000, 15000);
                if (fetched && fetched.status >= 200 && fetched.status < 300)
                    files.push({ name: extra, content: Buffer.from(fetched.body, 'utf8').toString('base64') });
            }
            return files;
        }
    }
    return null;
}
/** 读取 ~/.dsh/.agent-presets 下的预设清单(含启停状态与可选来源标记)。 */
async function presetList() {
    const dir = join(resolveDshHome(), '.agent-presets');
    let entries = [];
    try {
        entries = await readdir(dir);
    }
    catch {
        return [];
    }
    const out = [];
    for (const raw of entries) {
        const pdir = join(dir, raw);
        // 禁用态:目录名带 .disabled 后缀(PRESET_ID 不匹配,DSH 不发现)
        const enabled = !raw.endsWith('.disabled');
        const id = enabled ? raw : raw.slice(0, -'.disabled'.length);
        try {
            const meta = await readFile(join(pdir, 'preset.yml'), 'utf8');
            const m = /^name:\s*(.+)$/m.exec(meta);
            const d = /^description:\s*(.+)$/m.exec(meta);
            let source = '';
            try {
                const s = JSON.parse(await readFile(join(pdir, 'dpm.source.json'), 'utf8'));
                if (typeof s?.repo === 'string')
                    source = s.repo;
            }
            catch { /* 无来源标记 */ }
            const files = [];
            for (const f of ['preset.yml', 'agent.cordis.yml']) {
                try {
                    if (existsSync(join(pdir, f)))
                        files.push(f);
                }
                catch { /* ignore */ }
            }
            try {
                for (const it of await readdir(pdir))
                    if (it.endsWith('.mjs'))
                        files.push(it);
            }
            catch { /* ignore */ }
            out.push({ id, name: (m?.[1] ?? id).trim(), description: (d?.[1] ?? '').trim(), dir: pdir, files, source, enabled });
        }
        catch { /* 非预设目录,跳过 */ }
    }
    return out;
}
/** 读预设目录内文件内容(用于分享打包;限制单文件大小)。 */
async function presetFiles(id) {
    const base = join(resolveDshHome(), '.agent-presets', id);
    const out = [];
    const walk = async (rel) => {
        const full = join(base, rel);
        try {
            const st = await readFile(full);
            if (st.length > 200 * 1024)
                return; // 单文件 >200KB 不分享
            out.push({ name: rel.replace(/\\/g, '/'), content: st.toString('base64') });
        }
        catch { /* ignore */ }
    };
    try {
        const entries = await readdir(base, { withFileTypes: true });
        for (const e of entries) {
            if (e.isDirectory())
                continue;
            if (e.name.endsWith('.mjs') || e.name === 'preset.yml' || e.name === 'agent.cordis.yml')
                await walk(e.name);
        }
    }
    catch { /* ignore */ }
    return out;
}
/** 拉取 GitHub 仓库的 tags 列表(作为可选择的版本;代理失败/限流自动直连)。 */
async function remoteTags(repo) {
    const u = `https://api.github.com/repos/${repo}/tags?per_page=100`;
    const headers = { accept: 'application/vnd.github+json', 'user-agent': 'dsh-plugin-manager' };
    let data = [];
    const fetched = await githubFetch(u, headers, 8000, 20000);
    if (fetched && fetched.status >= 200 && fetched.status < 300) {
        try {
            data = JSON.parse(fetched.body);
        }
        catch {
            data = [];
        }
    }
    return data.map((t) => t.name ?? '').filter(Boolean);
}
const STATE_FILE = '.dsh-plugin-manager.json';
async function loadState(profileName = 'web') {
    try {
        return JSON.parse(await readFile(join(profileDir(profileName), STATE_FILE), 'utf8'));
    }
    catch {
        return { categories: {}, descriptions: {}, language: '', model: '' };
    }
}
async function saveState(state, profileName = 'web') {
    await writeFile(join(profileDir(profileName), STATE_FILE), JSON.stringify(state, null, 2) + '\n', 'utf8');
}
/**
 * 直连 GET(node:https,绕过全局代理分流)——用于代理链路不可用时 GitHub API 的兜底。
 * 返回 { status, body } 或抛错。
 */
function directGet(url, headers, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, { headers, timeout: timeoutMs }, (res) => {
            const chunks = [];
            res.on('data', (c) => chunks.push(c));
            res.on('end', () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString('utf8') }));
        });
        req.on('timeout', () => { req.destroy(new Error('timeout')); });
        req.on('error', (e) => reject(e));
    });
}
async function githubSearch(token, q, page, perPage = 24, sortBy = '', order = 'desc') {
    const params = new URLSearchParams({ q, page: String(page), per_page: String(perPage) });
    if (sortBy) {
        params.set('sort', sortBy);
        params.set('order', order);
    }
    const headers = { accept: 'application/vnd.github+json', 'user-agent': 'dsh-plugin-manager' };
    if (token)
        headers.authorization = `Bearer ${token}`;
    const url = `https://api.github.com/search/repositories?${params}`;
    const fetched = await githubFetch(url, headers, 10000, 22000);
    if (!fetched)
        throw new Error('GitHub API 无法连接(官方与镜像均失败)');
    const res = new Response(fetched.body, { status: fetched.status, headers: { 'content-type': 'application/json' } });
    if (!res.ok) {
        if (res.status === 403)
            throw new Error('GitHub API 限流');
        if (res.status === 401)
            throw new Error('GitHub token 无效');
        throw new Error(`GitHub API ${res.status}`);
    }
    const data = await res.json();
    const items = (data?.items ?? []).map((it) => ({ id: it.id, full_name: it.full_name, name: it.name, description: it.description ?? '', star: it.stargazers_count ?? 0, updated_at: it.updated_at ?? '', html_url: it.html_url ?? '', default_branch: it.default_branch ?? 'master', topics: it.topics ?? [], owner: it.owner?.login ?? '', owner_avatar: it.owner?.avatar_url ?? '' }));
    return { items, total: data?.total_count ?? items.length };
}
/** GitHub 镜像链(第一个永远是官方地址;失败/超时依次切换镜像)。 */
const GITHUB_MIRRORS = ['', 'https://ghfast.top/', 'https://gh-proxy.com/', 'https://ghproxy.net/', 'https://github.moeyy.xyz/'];
/**
 * 通用 GitHub 拉取:官方源走本机代理优先、直连兜底;镜像源(国内加速站)直连优先,
 * 不受本机代理节点状态影响。每个源超时 timeoutMs,总时长不超过 totalMs。
 * 返回 {status, body} 或 null。
 */
async function githubFetch(url, headers, timeoutMs = 8000, totalMs = 30000) {
    const started = Date.now();
    for (const mirror of GITHUB_MIRRORS) {
        if (Date.now() - started > totalMs)
            break;
        const u = mirror ? mirror + url : url;
        const remaining = totalMs - (Date.now() - started);
        const per = Math.min(timeoutMs, remaining);
        if (mirror) {
            // 镜像:直连优先(镜像本身是国内加速站,绕代理反而受节点状态拖累)
            try {
                const direct = await directGet(u, headers, per);
                if (direct.status >= 200 && direct.status < 300)
                    return { status: direct.status, body: direct.body };
                if (direct.status === 404)
                    return { status: 404, body: '' };
            }
            catch { /* fallthrough */ }
            try {
                const res = await fetch(u, { headers, signal: AbortSignal.timeout(per) });
                if (res.ok)
                    return { status: res.status, body: await res.text() };
                if (res.status === 404)
                    return { status: 404, body: '' };
            }
            catch { /* ignore */ }
        }
        else {
            // 官方源:代理优先(节点正常时最快),直连兜底
            try {
                const res = await fetch(u, { headers, signal: AbortSignal.timeout(per) });
                if (res.ok)
                    return { status: res.status, body: await res.text() };
                if (res.status === 404)
                    return { status: 404, body: '' };
            }
            catch { /* fallthrough */ }
            try {
                const direct = await directGet(u, headers, per);
                if (direct.status >= 200 && direct.status < 300)
                    return { status: direct.status, body: direct.body };
                if (direct.status === 404)
                    return { status: 404, body: '' };
            }
            catch { /* ignore */ }
        }
    }
    return null;
}
/** raw 抓取(官方 → 镜像链,总超时 12s),返回状态码便于区分 404 与网络失败。 */
async function rawFetch(url, timeout = 4500) {
    const headers = { 'user-agent': 'dsh-plugin-manager' };
    const r = await githubFetch(url, headers, timeout, 12000);
    if (!r)
        return { ok: false, status: 0, body: '' };
    return { ok: r.status >= 200 && r.status < 300, status: r.status, body: r.body };
}
/**
 * 验证仓库是否为 DSH 插件/预设(不调 AI,纯文件探测,请求量最小化):
 * package.json 含 dsh 声明 → 插件;preset.yml + agent.cordis.yml → 预设。
 * 网络失败直接 unknown(不再深挖,避免拖慢市场加载)。
 */
async function isRealDshPlugin(owner, repo, branch) {
    const ref = branch || 'main';
    const base = (p) => `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${p}`;
    const repoName = repo.split('/').pop() ?? '';
    const probePreset = async () => {
        // 只查两个最可能的路径:根 与 preset/<仓库名>/
        for (const dir of ['', `preset/${repoName}/`]) {
            const py = await rawFetch(base(dir + 'preset.yml'));
            if (py.status === 404)
                continue;
            if (!py.ok)
                return { real: false, type: 'unknown', pkg: null }; // 网络失败,放弃
            const ac = await rawFetch(base(dir + 'agent.cordis.yml'));
            if (ac.ok)
                return { real: true, type: 'preset', pkg: null };
            return { real: false, type: 'unknown', pkg: null }; // preset.yml 在但 agent 缺失
        }
        return { real: false, type: 'unknown', pkg: null };
    };
    // 1. 根 package.json
    const pkgR = await rawFetch(base('package.json'));
    if (pkgR.status === 404)
        return probePreset();
    if (!pkgR.ok)
        return { real: false, type: 'unknown', pkg: null }; // 网络失败
    try {
        const pkg = JSON.parse(pkgR.body);
        if (pkg && (pkg.dsh?.bundle || pkg.dsh?.client || pkg.dsh?.profile || (pkg.name?.startsWith('@') && pkg.name.includes('/dsh-')))) {
            return { real: true, type: pkg.dsh?.profile ? 'preset' : 'plugin', pkg };
        }
    }
    catch { /* 非 JSON */ }
    // package.json 存在但无 dsh 声明 → 可能是预设仓库(如 dsh-router-standard)
    return probePreset();
}
/** 并发受限的批量验证(避免串行 24×3 次请求导致 /market 超时)。 */
async function verifyPluginsBatched(items, concurrency = 4) {
    const results = new Array(items.length).fill({ real: false, pkg: null });
    let next = 0;
    const worker = async () => {
        for (;;) {
            const i = next++;
            if (i >= items.length)
                return;
            try {
                results[i] = await isRealDshPlugin(items[i].owner, items[i].name, items[i].default_branch);
            }
            catch {
                results[i] = { real: false, pkg: null };
            }
        }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
    return results;
}
async function addAllowBuild(workspaceYaml, name) {
    try {
        let text = '';
        try {
            text = await readFile(workspaceYaml, 'utf8');
        }
        catch {
            text = '';
        }
        const key = name.split('/').pop() || name;
        const block = /allowBuilds:\s*([\s\S]*?)(\n\S|\n*$)/.exec(text);
        if (block && block[1].includes(key))
            return false;
        await writeFile(workspaceYaml, text.trimEnd() + `\nallowBuilds:\n  ${key}: true\n`, 'utf8');
        return true;
    }
    catch {
        return false;
    }
}
/** 从 ~/.dsh/settings.yaml 解析 llm-pi-ai.providers.*.models(轻量行扫描,只认固定缩进模式)。 */
async function modelsFromSettings() {
    const file = join(resolveDshHome(), 'settings.yaml');
    let text = '';
    try {
        text = await readFile(file, 'utf8');
    }
    catch {
        return [];
    }
    const out = [];
    let inPiAi = false;
    let inProviders = false;
    let cur = null;
    let inModels = false;
    for (const line of text.split('\n')) {
        const m = /^(\s*)(\S.*)$/.exec(line);
        if (!m)
            continue;
        const content = m[2];
        if (!inPiAi) {
            if (content === 'llm-pi-ai:')
                inPiAi = true;
            continue;
        }
        if (!inProviders) {
            if (content === 'providers:')
                inProviders = true;
            continue;
        }
        if (content === 'models:') {
            inModels = true;
            continue;
        }
        const providerHead = /^([A-Za-z0-9._-]+):$/.exec(content);
        if (providerHead && !content.startsWith('-')) {
            cur = { id: providerHead[1], name: providerHead[1], models: [] };
            out.push(cur);
            inModels = false;
            continue;
        }
        if (inModels && cur) {
            const mm = /^- id:\s*(\S+)$/.exec(content);
            if (mm)
                cur.models.push(mm[1]);
        }
    }
    return out;
}
async function installFromGithub(repo, profileName = 'web') {
    const spec = repo.includes('github.com/') ? repo : `github:${repo}`;
    const args = ['plugin', '--profile', profileName, 'add', spec];
    const r = await installWithMirror(args);
    if (!r.ok && /allowBuilds|prepare|build script/i.test(r.message)) {
        const allow = await addAllowBuild(join(profileDir(profileName), 'pnpm-workspace.yaml'), repo);
        if (allow) {
            const r2 = await installWithMirror(args);
            return { ok: r2.ok, allowBuilds: allow, message: r2.message };
        }
    }
    return { ok: r.ok, allowBuilds: false, message: r.message };
}
export function apply(rootCtx) {
    const ctx = rootCtx;
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: API,
        handler: async (req, res) => {
            const url = new URL(req.url ?? '/', 'http://localhost');
            const path = url.pathname.slice(API.length) || '/';
            const method = req.method ?? 'GET';
            try {
                if (method === 'GET' && path === '/installed') {
                    const inv = pluginInventory();
                    const state = await loadState();
                    const plugins = [];
                    for (const p of inv.plugins) {
                        const meta = await pkgMeta(p.local ? p.dir : null, p.pkg);
                        plugins.push({ ...p, version: meta.version, repo: meta.repo, category: state.categories?.[p.pkg] ?? '未分类', description: state.descriptions?.[p.pkg]?.text ?? '', synced: state.descriptions?.[p.pkg]?.synced ?? false });
                    }
                    return send(res, 200, { ok: true, dshHome: inv.dshHome, profileDir: inv.profile.dir, plugins, presets: await presetList(), state: { categories: state.categories, descriptionCount: Object.keys(state.descriptions ?? {}).length } });
                }
                if (method === 'GET' && path === '/models') {
                    const out = [];
                    const known = new Map(); // id -> name
                    const fromSvc = new Map();
                    try {
                        const providers = typeof ctx.llm.listProviders === 'function' ? (ctx.llm.listProviders() ?? []) : [];
                        for (const provider of providers) {
                            const id = typeof provider === 'string' ? provider : (provider?.id ?? String(provider));
                            const name = typeof provider === 'string' ? provider : (provider?.name ?? id);
                            known.set(id, name);
                            try {
                                const models = (await ctx.llm.listModels?.(id)) ?? [];
                                fromSvc.set(id, models.map((m) => typeof m === 'string' ? m : (m?.id ?? String(m))));
                            }
                            catch { /* 适配器未实现/报错时忽略,由配置兜底 */ }
                        }
                    }
                    catch { /* ignore */ }
                    // 配置兜底:settings.yaml 中的模型列表(用户实际配置的 provider/models)
                    const fromCfg = await modelsFromSettings();
                    const cfgMap = new Map(fromCfg.map((p) => [p.id, p]));
                    for (const p of fromCfg) {
                        if (!known.has(p.id))
                            known.set(p.id, p.name);
                        if (!fromSvc.has(p.id))
                            fromSvc.set(p.id, p.models);
                    }
                    for (const [id, models] of fromSvc)
                        out.push({ id, name: known.get(id) ?? id, models });
                    return send(res, 200, { ok: true, providers: out });
                }
                if (method === 'GET' && path === '/market') {
                    const qRaw = url.searchParams.get('q') ?? '';
                    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
                    const sort = url.searchParams.get('sort') ?? 'best';
                    const typeFilter = url.searchParams.get('type') ?? ''; // '' | plugin | preset
                    const token = url.searchParams.get('token') || '';
                    const q = ['topic:dsh-plugin', qRaw].filter(Boolean).join(' ');
                    const sortBy = sort === 'stars' ? 'stars' : sort === 'updated' ? 'updated' : '';
                    const { items, total } = await githubSearch(token, q, page, 24, sortBy);
                    const installedSet = new Set(pluginInventory().plugins.map((p) => p.pkg));
                    const verified = await verifyPluginsBatched(items.map((it) => ({ owner: it.owner, name: it.name, default_branch: it.default_branch })), 16);
                    const results = items.map((it, i) => {
                        const v = verified[i];
                        return { ...it, real: v?.real ?? false, type: v?.type ?? 'unknown', installHint: v?.real ? 'dsh plugin add ' + it.full_name : '源码安装（需人工核验）', installed: installedSet.has(it.full_name) || installedSet.has('@' + it.full_name) };
                    }).filter((it) => !typeFilter || it.type === typeFilter);
                    return send(res, 200, { ok: true, items: results, total, page });
                }
                if (method === 'POST') {
                    const body = await readJsonBody(req);
                    const profile = body?.profile || 'web';
                    if (path === '/ai-market-search') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const desc = String(body?.desc ?? '').trim();
                        if (!desc)
                            return send(res, 400, { ok: false, message: '请输入插件需求描述' });
                        const exclude = Array.isArray(body?.exclude) ? body.exclude.map((x) => String(x)) : [];
                        try {
                            // 1. AI 生成 3 组不同角度的搜索查询(每组 2-3 个具体关键词)
                            const q = await llmText(ctx, { provider: body?.provider, model, text: `根据用户需求生成 3 组 GitHub 搜索查询,每组 2-3 个英文关键词(空格分隔),不同角度覆盖需求。只输出 3 行,每行一组关键词。不要用 plugin/github/harness 这类通用词。需求:${desc}`, system: '只输出 3 行空格分隔的英文关键词,不要解释。', purpose: 'market-search', maxTokens: 128, timeoutMs: 30000 });
                            let groups = (q || '').split(/\n+/).map((l) => l.trim()).filter(Boolean).slice(0, 3);
                            // LLM 输出为空时用原始需求兜底(GitHub 支持中文/混合搜索);组数不足不硬补(每组已有两种查询)
                            if (!groups.length)
                                groups = [desc.slice(0, 40)];
                            // 2. 每组两种查询:topic 精准 + 宽泛(不带 topic,覆盖未打标签的插件);
                            //    并发执行控制总时长(串行 6 次在弱网下会超过前端 90s 超时)
                            const seen = new Set();
                            const merged = [];
                            const installedSet = new Set(pluginInventory().plugins.map((p) => p.pkg));
                            const queries = groups.flatMap((g) => [`topic:dsh-plugin ${g}`, `${g} deepseek harness`]);
                            const settled = await Promise.allSettled(queries.map((searchQ) => githubSearch('', searchQ, 1, 24)));
                            for (const r of settled) {
                                if (r.status !== 'fulfilled')
                                    continue;
                                for (const it of r.value.items) {
                                    if (!seen.has(it.full_name) && !exclude.includes(it.full_name)) {
                                        seen.add(it.full_name);
                                        merged.push(it);
                                    }
                                }
                            }
                            // 候选先按 star 降序(满足"收藏最多"类需求;AI 看到的也是收藏最高的前 60)
                            merged.sort((a, b) => (b.star ?? 0) - (a.star ?? 0));
                            // 3. AI 自主筛选:按需求匹配 + star 排序,选最合适的 20 个
                            let chosen = merged;
                            if (merged.length > 20) {
                                try {
                                    const listText = merged.slice(0, 60).map((m) => `${m.full_name} ★${m.star} ${(m.description || '').slice(0, 80)}`).join('\n');
                                    const pick = await llmText(ctx, { provider: body?.provider, model, text: `用户需求:${desc}\n\n候选插件(名称 ★星数 描述):\n${listText}\n\n请挑选最符合需求的 20 个,优先选择 star 数高、与需求匹配的,只输出仓库名(owner/repo),每行一个。`, system: '只输出 20 行 owner/repo,不要解释。', purpose: 'market-filter', maxTokens: 512, timeoutMs: 45000 });
                                    const picked = new Set((pick || '').match(/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g) ?? []);
                                    if (picked.size > 0) {
                                        const byPick = [];
                                        const rest = [];
                                        for (const it of merged) {
                                            if (picked.has(String(it.full_name)))
                                                byPick.push(it);
                                            else
                                                rest.push(it);
                                        }
                                        // AI 挑中的与补位的都按 star 降序排列
                                        byPick.sort((a, b) => (b.star ?? 0) - (a.star ?? 0));
                                        rest.sort((a, b) => (b.star ?? 0) - (a.star ?? 0));
                                        chosen = [...byPick, ...rest];
                                    }
                                }
                                catch { /* 筛选失败用默认排序 */ }
                            }
                            // 4. 验证类型并返回前 20 + 全部候选(供滚动补批)
                            const top = chosen.slice(0, 20);
                            const verified = await verifyPluginsBatched(top.map((it) => ({ owner: it.owner, name: it.name, default_branch: it.default_branch })), 16);
                            const results = top.map((it, i) => {
                                const v = verified[i];
                                return { ...it, real: v?.real ?? false, type: v?.type ?? 'plugin', installHint: v?.real ? 'dsh plugin add ' + it.full_name : '源码安装（需人工核验）', installed: installedSet.has(it.full_name) || installedSet.has('@' + it.full_name) };
                            });
                            const rest = chosen.slice(20).map((it) => ({ full_name: it.full_name, name: it.name, star: it.star ?? 0, description: it.description ?? '', updated_at: it.updated_at ?? '', html_url: it.html_url ?? '', topics: it.topics ?? [], owner: it.owner ?? '', owner_avatar: it.owner_avatar ?? '', real: true, type: 'plugin', installed: installedSet.has(it.full_name) || installedSet.has('@' + it.full_name) }));
                            return send(res, 200, { ok: true, items: results, rest, total: chosen.length, page: 1, query: desc.slice(0, 40) });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/market-intro') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const repo = String(body?.repo ?? '').trim();
                        if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo))
                            return send(res, 400, { ok: false, message: '仓库名不合法(应为 owner/repo)' });
                        const lang = body?.language || '中文';
                        try {
                            const intro = await llmText(ctx, { provider: body?.provider, model, text: `请用${lang}以一两句话介绍 GitHub 上的 DeepSeek Harness 插件 ${repo}。已知信息:${String(body?.desc ?? '')}`, system: '你是插件介绍撰写者,输出简洁的一句话介绍,不要输出其他内容。', purpose: 'market-intro', maxTokens: 512, timeoutMs: 45000 });
                            return send(res, 200, { ok: true, intro });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/ai-install') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const spec = String(body?.spec ?? '').trim();
                        if (!spec || spec.length > 200 || /[\r\n]/.test(spec))
                            return send(res, 400, { ok: false, message: '安装目标不合法' });
                        const error = String(body?.error ?? '');
                        const profile = body?.profile || 'web';
                        try {
                            // AI 分析失败原因并给出建议
                            let advice = '';
                            try {
                                advice = await llmText(ctx, { provider: body?.provider, model, text: `DSH 插件安装命令失败。\n安装目标: ${spec}\n失败原因: ${error || '(未知)'}\n请分析原因并给出简短修复建议(如需要放行 allowBuilds 请明确说 allowBuilds;如命令语法问题请给出正确命令)。`, system: '你是 DSH 插件安装专家,只输出简短的具体修复建议。', purpose: 'ai-install', maxTokens: 256, timeoutMs: 45000 });
                            }
                            catch { /* 建议失败不影响重试 */ }
                            // 尝试修复后重试
                            const args = ['plugin', '--profile', profile, 'add', spec];
                            let r = await installWithMirror(args);
                            if (!r.ok && /allowBuilds|prepare|build script/i.test(r.message)) {
                                const repoMatch = /(?:github:|\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/.exec(spec);
                                const allowTarget = repoMatch?.[1] ?? spec;
                                const allow = await addAllowBuild(join(profileDir(profile), 'pnpm-workspace.yaml'), allowTarget);
                                if (allow)
                                    r = await installWithMirror(args);
                            }
                            if (r.ok)
                                return send(res, 200, { ok: true, message: 'AI 安装成功', allowBuilds: /allowBuilds/i.test(r.message) });
                            // 失败:AI 总结原因
                            let reason = r.message;
                            if (advice) {
                                try {
                                    reason = await llmText(ctx, { provider: body?.provider, model, text: `DSH 插件安装仍然失败。\n安装目标: ${spec}\n错误输出: ${r.message}\n请用一两句话向用户解释失败原因和下一步建议。`, system: '你是 DSH 安装助手,只输出简短原因与建议。', purpose: 'ai-install-reason', maxTokens: 256, timeoutMs: 45000 });
                                }
                                catch { /* 用原始错误 */ }
                            }
                            return send(res, 200, { ok: false, message: r.message, aiReason: reason, advice });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/classify') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const state = await loadState(profile);
                        const unclassified = (body?.plugins ?? []).filter((p) => !state.categories?.[p.pkg]);
                        const out = { ...(state.categories ?? {}) };
                        for (const p of unclassified) {
                            try {
                                const text = await llmText(ctx, { provider: body?.provider, model, text: `插件：${p.pkg}\n描述：${p.description || '(无)'}\n请只输出一个中文分类名（如：核心/框架、AI/模型、工具/效率、安全/权限、界面/体验、工作流、未分类）。只输出分类名。`, system: '你是插件分类器，只输出单个中文分类标签。', purpose: 'classify-plugin', maxTokens: 32, timeoutMs: 30000 });
                                out[p.pkg] = (text || '').replace(/[。.！!…\s]/g, '').slice(0, 8) || '未分类';
                            }
                            catch {
                                out[p.pkg] = '未分类';
                            }
                        }
                        state.categories = out;
                        await saveState(state, profile);
                        return send(res, 200, { ok: true, categories: out });
                    }
                    if (path === '/summarize') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const state = await loadState(profile);
                        const pkg = body?.pkg ?? '';
                        const lang = body?.language || 'zh';
                        const prev = state.descriptions?.[pkg];
                        if (prev?.synced) {
                            const text = await llmText(ctx, { provider: body?.provider, model, text: `这是插件 ${pkg} 的变更说明：${body?.text || ''}。是否包含明显新增功能或大迭代？是输出 1，否则输出 0。只输出 0 或 1。`, system: '只输出 0 或 1。', purpose: 'diff-judge', maxTokens: 4, timeoutMs: 20000 });
                            if ((text || '').trim() !== '1')
                                return send(res, 200, { ok: true, description: prev.text, langs: prev.langs, cached: true, reason: '版本更新无实质新增功能，沿用已同步简介' });
                        }
                        const desc = await llmText(ctx, { provider: body?.provider, model, text: `请用${lang}以一两句话介绍 DeepSeek Harness 插件 ${pkg} 的功能用途。原始信息：${body?.text || '(仅仓库名)'}`, system: '你是插件简介撰写者。只输出一句简介文本本身,不要解释、不要提问、不要输出任何其他内容。', purpose: 'summarize-plugin', maxTokens: 256, timeoutMs: 60000 });
                        state.descriptions[pkg] = { text: desc, langs: lang, synced: true, at: Date.now() };
                        await saveState(state, profile);
                        return send(res, 200, { ok: true, description: desc, langs: lang, cached: false });
                    }
                    if (path === '/fix') {
                        const model = body?.model;
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const pkg = body?.pkg || '';
                        const n = pkg.includes('/') ? pkg.split('/').pop() : pkg;
                        const found = await githubSearch('', n || '', 1, 5).catch(() => null);
                        const match = (found?.items ?? []).find((it) => it.name.toLowerCase() === (n || '').toLowerCase());
                        if (!match)
                            return send(res, 200, { ok: false, fixable: false, reason: 'GitHub 上不存在可严格核对的项目' });
                        const verified = await isRealDshPlugin(match.owner, match.name, match.default_branch);
                        if (!verified.real)
                            return send(res, 200, { ok: false, fixable: false, reason: `仓库 ${match.full_name} 存在但内容与 DSH 插件不一致（严格核对失败）` });
                        return send(res, 200, { ok: true, fixable: true, repo: match.full_name, message: '严格核对通过，可重新拉取修复' });
                    }
                    if (path === '/check-update') {
                        const pkg = body?.pkg;
                        if (!pkg)
                            return send(res, 400, { ok: false, message: '缺少包名' });
                        const inv = pluginInventory();
                        const target = inv.plugins.find((p) => p.pkg === pkg);
                        const meta = await pkgMeta(target?.local ? target.dir : null, pkg);
                        const depSpec = inv.profile.deps[pkg] ?? '';
                        const npm = isNpmDep(depSpec) || !meta.repo;
                        // npm 源用 npm registry,github 源用 GitHub HEAD
                        const latest = npm ? await npmLatestVersion(pkg) : (meta.repo ? await remotePkgVersion(meta.repo) : '');
                        if (!latest)
                            return send(res, 200, { ok: true, checkable: false, reason: npm ? '无法读取 npm 版本' : '无法读取远程版本(仓库可能不存在)', current: meta.version, repo: meta.repo ?? undefined });
                        const hasUpdate = !!meta.version && compareVersions(meta.version, latest) < 0;
                        return send(res, 200, { ok: true, checkable: true, hasUpdate, current: meta.version, latest, repo: meta.repo ?? undefined, updateCmd: npm ? `dsh plugin --profile ${body?.profile || 'web'} add ${pkg}@${latest}` : `dsh plugin --profile ${body?.profile || 'web'} add github:${meta.repo}` });
                    }
                    if (path === '/preset-toggle') {
                        const id = body?.id;
                        const enable = !!body?.enabled;
                        if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id))
                            return send(res, 400, { ok: false, message: '预设名不合法' });
                        const base = join(resolveDshHome(), '.agent-presets');
                        const from = join(base, enable ? id + '.disabled' : id);
                        const to = join(base, enable ? id : id + '.disabled');
                        try {
                            await rename(from, to);
                            return send(res, 200, { ok: true, message: `预设 ${id} 已${enable ? '启用' : '停用'}(重启 DSH 后生效)` });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/preset-check-update') {
                        const id = body?.id;
                        if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id))
                            return send(res, 400, { ok: false, message: '预设名不合法' });
                        const src = await presetSource(id);
                        if (!src)
                            return send(res, 200, { ok: true, checkable: false, reason: '预设无 GitHub 来源,无法检测更新' });
                        const head = await remoteHeadCommit(src.repo);
                        if (!head)
                            return send(res, 200, { ok: true, checkable: false, reason: '无法读取仓库信息', repo: src.repo });
                        if (!src.commit) {
                            await writePresetSource(id, { repo: src.repo, commit: head });
                            return send(res, 200, { ok: true, checkable: true, hasUpdate: false, current: 'HEAD', latest: head.slice(0, 7), repo: src.repo, note: '已记录当前版本(首次检测)' });
                        }
                        const hasUpdate = src.commit !== head;
                        return send(res, 200, { ok: true, checkable: true, hasUpdate, current: src.commit.slice(0, 7), latest: head.slice(0, 7), repo: src.repo });
                    }
                    if (path === '/preset-versions') {
                        const id = body?.id;
                        if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id))
                            return send(res, 400, { ok: false, message: '预设名不合法' });
                        const src = await presetSource(id);
                        if (!src)
                            return send(res, 200, { ok: true, listable: false, reason: '预设无 GitHub 来源' });
                        try {
                            const tags = await remoteTags(src.repo);
                            if (!tags.length)
                                return send(res, 200, { ok: true, listable: false, reason: '无版本信息', repo: src.repo });
                            return send(res, 200, { ok: true, listable: true, versions: tags, current: src.version ?? src.commit?.slice(0, 7) ?? '', repo: src.repo });
                        }
                        catch {
                            return send(res, 200, { ok: true, listable: false, reason: '加载失败,请检查网络', repo: src.repo });
                        }
                    }
                    if (path === '/preset-update') {
                        const id = body?.id;
                        if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id))
                            return send(res, 400, { ok: false, message: '预设名不合法' });
                        const src = await presetSource(id);
                        if (!src)
                            return send(res, 200, { ok: false, message: '预设无 GitHub 来源,无法更新' });
                        const tag = typeof body?.tag === 'string' && body.tag.trim() ? body.tag.trim() : '';
                        if (tag && !/^[A-Za-z0-9._-]+$/.test(tag))
                            return send(res, 400, { ok: false, message: '版本号不合法' });
                        const ref = tag || 'HEAD';
                        const files = await fetchPresetFiles(src.repo, ref);
                        if (!files)
                            return send(res, 200, { ok: false, message: `无法从 ${src.repo} 拉取预设文件(请确认仓库结构)` });
                        const base = join(resolveDshHome(), '.agent-presets', id);
                        try {
                            for (const f of files) {
                                const fn = basename(f.name);
                                if (!/^[A-Za-z0-9._-]+$/.test(fn))
                                    continue;
                                await writeFile(join(base, fn), Buffer.from(f.content, 'base64'), 'utf8');
                            }
                            if (!existsSync(join(base, 'preset.yml')))
                                return send(res, 200, { ok: false, message: '拉取结果缺少 preset.yml' });
                            const head = tag ? '' : await remoteHeadCommit(src.repo);
                            await writePresetSource(id, { repo: src.repo, commit: head || src.commit || '', version: tag || src.version || '' });
                            return send(res, 200, { ok: true, message: `预设 ${id} 已更新${tag ? '到 ' + tag : '到最新'}(重启 DSH 后生效)` });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/preset-files') {
                        const id = body?.id;
                        if (!id || !/^[A-Za-z0-9._-]+$/.test(id))
                            return send(res, 400, { ok: false, message: '预设名不合法' });
                        const files = await presetFiles(id);
                        if (!files.length)
                            return send(res, 200, { ok: false, message: '无法读取预设文件' });
                        return send(res, 200, { ok: true, files });
                    }
                    if (path === '/install-preset') {
                        const name = body?.name;
                        const files = body?.files;
                        if (!name || !/^[A-Za-z0-9._-]+$/.test(name))
                            return send(res, 400, { ok: false, message: '预设名不合法(仅字母数字._-)' });
                        if (!Array.isArray(files) || !files.length)
                            return send(res, 400, { ok: false, message: '缺少预设文件' });
                        const base = join(resolveDshHome(), '.agent-presets', name);
                        try {
                            // 粘贴安装的新预设名目录不存在,先创建(已存在时无副作用)
                            await mkdir(base, { recursive: true });
                            for (const f of files) {
                                if (!f || typeof f.name !== 'string' || typeof f.content !== 'string')
                                    continue;
                                const fn = basename(f.name);
                                if (!/^[A-Za-z0-9._-]+$/.test(fn))
                                    continue;
                                if (!(fn.endsWith('.mjs') || fn === 'preset.yml' || fn === 'agent.cordis.yml'))
                                    continue;
                                await writeFile(join(base, fn), Buffer.from(f.content, 'base64'), 'utf8');
                            }
                            if (!existsSync(join(base, 'preset.yml')))
                                return send(res, 200, { ok: false, message: '预设缺少 preset.yml,安装不完整' });
                            return send(res, 200, { ok: true, message: `预设 ${name} 已安装,重启 DSH 后可在预设选择器中看到` });
                        }
                        catch (e) {
                            return send(res, 500, { ok: false, message: String(e?.message ?? e) });
                        }
                    }
                    if (path === '/versions') {
                        const pkg = body?.pkg;
                        if (!pkg)
                            return send(res, 400, { ok: false, message: '缺少包名' });
                        const inv = pluginInventory();
                        const target = inv.plugins.find((p) => p.pkg === pkg);
                        const meta = await pkgMeta(target?.local ? target.dir : null, pkg);
                        if (!meta.repo)
                            return send(res, 200, { ok: true, listable: false, reason: '非 GitHub 来源,无版本信息', current: meta.version });
                        try {
                            const tags = await remoteTags(meta.repo);
                            if (!tags.length)
                                return send(res, 200, { ok: true, listable: false, reason: '无版本信息', current: meta.version, repo: meta.repo });
                            return send(res, 200, { ok: true, listable: true, versions: tags, current: meta.version, repo: meta.repo });
                        }
                        catch (e) {
                            return send(res, 200, { ok: true, listable: false, reason: '加载失败,请检查网络', current: meta.version, repo: meta.repo });
                        }
                    }
                    if (path === '/update') {
                        const pkg = body?.pkg;
                        if (!pkg)
                            return send(res, 400, { ok: false, message: '缺少包名' });
                        const profile = body?.profile || 'web';
                        const inv = pluginInventory();
                        const target = inv.plugins.find((p) => p.pkg === pkg);
                        const meta = await pkgMeta(target?.local ? target.dir : null, pkg);
                        const depSpec = inv.profile.deps[pkg] ?? '';
                        const win32 = process.platform === 'win32';
                        const cmd = win32 ? 'npx' : 'dsh';
                        const tag = typeof body?.tag === 'string' && body.tag.trim() ? body.tag.trim() : '';
                        // npm 源(版本号/latest 形式):保持 npm 更新 —— 绝不换成 github 源码包
                        // (github 源码包通常缺构建产物 lib/,会导致 DSH 启动失败)
                        const isNpm = isNpmDep(depSpec) || !meta.repo;
                        if (isNpm) {
                            const latest = await npmLatestVersion(pkg);
                            if (!latest || (meta.version && compareVersions(meta.version, latest) >= 0)) {
                                return send(res, 200, { ok: true, message: `已是最新版本 (v${meta.version || latest})` });
                            }
                            // 指定具体版本号:覆盖 pnpm lockfile(裸 add/@latest 对已满足依赖不升级)
                            const r = await spawnDsh(['plugin', '--profile', profile, 'add', `${pkg}@${latest}`]);
                            return send(res, 200, { ok: r.ok, message: r.ok ? `已更新 ${pkg} 到 v${latest}` : r.message });
                        }
                        // GitHub 源
                        if (target?.local)
                            return send(res, 200, { ok: false, message: '本地目录插件无法自动更新,请在其源目录手动 git pull / 重新构建' });
                        const spec = `github:${meta.repo}${tag ? '#' + tag : ''}`;
                        const args = ['plugin', '--profile', profile, 'add', spec];
                        let r = await installWithMirror(args);
                        if (!r.ok && /allowBuilds|prepare|build script/i.test(r.message)) {
                            const allow = await addAllowBuild(join(profileDir(profile), 'pnpm-workspace.yaml'), meta.repo);
                            if (allow)
                                r = await installWithMirror(args);
                        }
                        return send(res, 200, { ok: r.ok, message: r.ok ? `已更新 ${pkg} 到 ${spec}` : r.message });
                    }
                    if (path === '/install-github') {
                        const repo = String(body?.repo ?? '').trim();
                        if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo))
                            return send(res, 400, { ok: false, message: '仓库名不合法(应为 owner/repo)' });
                        const r = await installFromGithub(repo, profile);
                        return send(res, 200, { ok: r.ok, message: r.message, allowBuilds: r.allowBuilds });
                    }
                    if (path === '/uninstall') {
                        const pkg = body?.pkg;
                        if (!pkg)
                            return send(res, 400, { ok: false, message: '缺少包名' });
                        const r = await spawnDsh(['plugin', '--profile', profile, 'remove', pkg]);
                        return send(res, 200, { ok: r.ok, message: r.message });
                    }
                    if (path === '/translate') {
                        const model = body?.model;
                        const targetLang = body?.targetLang || '';
                        const text = body?.text || '';
                        if (!model)
                            return send(res, 400, { ok: false, message: '请先选择要调用的 AI 模型' });
                        const translated = await llmText(ctx, { provider: body?.provider, model, text: `把下面界面文案翻译成${targetLang},保持简洁。\n\n${text}`, system: '你是 UI 翻译,只输出译文,必须保持每行的 "key=译文" 格式,不要改变 key,不要增删行。', purpose: 'translate-ui', maxTokens: 4096, timeoutMs: 90000 });
                        return send(res, 200, { ok: true, translated });
                    }
                    return send(res, 404, { ok: false, message: 'unknown api: ' + path });
                }
                return send(res, 404, { ok: false, message: 'not found' });
            }
            catch (err) {
                return send(res, 500, { ok: false, message: String(err?.message ?? err) });
            }
        },
    }), PKG + ': api');
}
//# sourceMappingURL=index.js.map