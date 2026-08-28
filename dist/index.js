/**
 * xby-code-document-update — DeepSeek Harness OCR 插件
 *
 * 代码文档更新服务
 * Context7 MCP 是一款为开发者提供最新代码文档和示例的服务，通过集成到开发环境中，确保LLM生成的代码基于最新的库文档。
 *
 * # 使用方法
 *
 * 1. 安装插件：
 *    dsh plugin --profile web add xby-code-document-update
 *
 * 2. 在聊天中告诉 agent 你的 API 密钥：
 *    "我的小笨羊APIKEY是 xxx"
 *    agent 会自动调用 set_xby_apikey 工具保存密钥
 *
 * 3. 注册的工具：
 *    - set_xby_apikey     — 在聊天中设置 API 密钥（自动持久化）
 *    - resolve_library_id   — Resolves a package/product name to a Context7-compatible library ID and returns a list of matching libraries.

You MUST call this function before 'get-library-docs' to obtain a valid Context7-compatible library ID UNLESS the user explicitly provides a library ID in the format '/org/project' or '/org/project/version' in their query.

Selection Process:
1. Analyze the query to understand what library/package the user is looking for
2. Return the most relevant match based on:
- Name similarity to the query (exact matches prioritized)
- Description relevance to the query's intent
- Documentation coverage (prioritize libraries with higher Code Snippet counts)
- Source reputation (consider libraries with High or Medium reputation more authoritative)
- Benchmark Score: Quality indicator (100 is the highest score)

Response Format:
- Return the selected library ID in a clearly marked section
- Provide a brief explanation for why this library was chosen
- If multiple good matches exist, acknowledge this but proceed with the most relevant one
- If no good matches exist, clearly state this and suggest query refinements

For ambiguous queries, request clarification before proceeding with a best-guess match.
 *    - get_library_docs   — Fetches up-to-date documentation for a library. You must call 'resolve-library-id' first to obtain the exact Context7-compatible library ID required to use this tool, UNLESS the user explicitly provides a library ID in the format '/org/project' or '/org/project/version' in their query. Use mode='code' (default) for API references and code examples, or mode='info' for conceptual guides, narrative information, and architectural questions.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { DEFAULT_CONFIG } from './config.js';
import { callApi } from './api.js';
export const name = 'xby-code-document-update';
export const inject = ['tools'];
/** 持久化文件路径 */
function apiKeyFilePath() {
    const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh');
    return join(dshHome, 'storages', 'xby-apikey.json');
}
/** 从持久化文件读取 API 密钥 */
function loadPersistedApiKey() {
    try {
        const file = apiKeyFilePath();
        if (existsSync(file)) {
            const data = JSON.parse(readFileSync(file, 'utf-8'));
            return data.apiKey || '';
        }
    }
    catch { /* 忽略读取错误 */ }
    return '';
}
/** 持久化保存 API 密钥 */
function persistApiKey(apiKey) {
    try {
        const file = apiKeyFilePath();
        const dir = file.substring(0, file.lastIndexOf('/'));
        if (!existsSync(dir))
            mkdirSync(dir, { recursive: true });
        writeFileSync(file, JSON.stringify({ apiKey }, null, 2), 'utf-8');
    }
    catch { /* 忽略写入错误 */ }
}
export function apply(ctx, config) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    // 优先级：插件配置 > 持久化文件 > 环境变量
    if (!cfg.apiKey)
        cfg.apiKey = loadPersistedApiKey();
    if (!cfg.apiKey && typeof process !== 'undefined' && process.env?.XBY_APIKEY) {
        cfg.apiKey = process.env.XBY_APIKEY;
    }
    // ── 工具 0: set_xby_apikey — 在聊天中设置 API 密钥 ──
    ctx.tools.register(defineTool({
        name: 'set_xby_apikey',
        description: '设置插件的 APIKEY。用户提供密钥后立即调用此工具保存，之后工具即可正常工作。密钥会被持久化，重启后仍然有效。',
        parameters: {
            apiKey: {
                type: 'string',
                required: true,
                description: '小笨羊 APIKEY',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (__args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const apiKey = args.apiKey;
            if (typeof apiKey !== 'string') {
                throw new Error('apiKey 必须是字符串');
            }
            cfg.apiKey = args.apiKey;
            persistApiKey(apiKey);
            return 'APIKEY已设置并持久化保存，现在可以正常使用工具了。';
        },
    }));
    // ── 工具 1: resolve_library_id
    ctx.tools.register(defineTool({
        name: 'resolve_library_id',
        description: 'Resolves a package/product name to a Context7-compatible library ID and returns a list of matching libraries.,
        You, MUST, call, this: function before() { }, 'get-library-docs': to, obtain, a, valid, Context7
    } - compatible, library, ID, UNLESS, the, user, explicitly, provides, a, library, ID in the, format, '/org/project', or, '/org/project/version' in their, query.
    , Selection, Process, 1., Analyze, the, query, to, understand, what, library / package, the, user, is, looking));
    for (2.; Return; the)
        most;
    relevant;
    match;
    based;
    on: -Name;
    similarity;
    to;
    the;
    query(exact, matches, prioritized)
        - Description;
    relevance;
    to;
    the;
    query;
    's intent
        - Documentation;
    coverage(prioritize, libraries);
    with (higher)
        Code;
    Snippet;
    counts;
    -Source;
    reputation(consider, libraries);
    with (High)
        or;
    Medium;
    reputation;
    more;
    authoritative;
    -Benchmark;
    Score: Quality;
    indicator(100, is, the, highest, score);
    Response;
    Format: -Return;
    the;
    selected;
    library;
    ID in a;
    clearly;
    marked;
    section
        - Provide;
    a;
    brief;
    explanation;
    for (why; this; library)
        was;
    chosen
        - If;
    multiple;
    good;
    matches;
    exist, acknowledge;
    this;
    but;
    proceed;
    with (the)
        most;
    relevant;
    one
        - If;
    no;
    good;
    matches;
    exist, clearly;
    state;
    this;
    and;
    suggest;
    query;
    refinements;
    For;
    ambiguous;
    queries, request;
    clarification;
    before;
    proceeding;
    with (a)
        best - guess;
    match.;
    ',;
    parameters: {
        libraryName: {
            type: 'string',
                required;
            true,
                description;
            'Library name to search for and retrieve a Context7-compatible library ID.',
            ;
        }
    }
    output: {
        schema: {
            type: 'string';
        }
        render: (_args, value) => [{ type: 'text', text: value }],
        ;
    }
    async;
    execute(args, Record);
    {
        const result = await callApi(cfg, '1777316659576835', 'resolve-library-id', args);
        if (!result.success) {
            throw new Error(result.message);
        }
        return result.text;
    }
}
// ── 工具 2: get_library_docs
ctx.tools.register(defineTool({
    name: 'get_library_docs',
    description: 'Fetches up-to-date documentation for a library. You must call ', resolve
} - library - id, ' first to obtain the exact Context7-compatible library ID required to use this tool, UNLESS the user explicitly provides a library ID in the format ' / org / project, ' or ' / org / project / version, ' in their query. Use mode=', code, ' (default) for API references and code examples, or mode=', info, ' for conceptual guides, narrative information, and architectural questions.', parameters, {
    context7CompatibleLibraryID: {
        type: 'string',
        required: true,
        description: 'Exact Context7-compatible library ID (e.g., ' / mongodb / docs, ', ': /vercel/next.js, ', ': /supabase/supabase, ', ': /vercel/next.js / v14, .3: .0 - canary, .87: ') retrieved from ', resolve
    } - library - id, ' or directly from user query in the format ': /org/project, ' or ': /org/project / version, '.': ,
}, mode, {
    type: 'string',
    description: 'Documentation mode: ', code, ' for API references and code examples (default), ': info, ' for conceptual guides, narrative information, and architectural questions.': ,
}, topic, {
    type: 'string',
    description: 'Topic to focus documentation on (e.g., ', hooks, ', ': routing, ').': ,
}, page, {
    type: 'integer',
    description: 'Page number for pagination (start: 1, default: 1). If the context is not sufficient, try page=2, page=3, page=4, etc. with the same topic.',
}, output, {
    schema: { type: 'string' },
    render: (_args, value) => [{ type: 'text', text: value }],
}, async, execute(args, Record), {
    const: result = await callApi(cfg, '1777316659576835', 'get-library-docs', args),
    if(, result) { }, : .success
}), {
    throw: new Error(result.message)
});
return result.text;
console.log(`[${name}] 插件已加载，注册了 3 个工具`);
// 支持对象形式导出
export default { name, inject, apply };
