// The jira-sync hooks' own Jira calls: the two status moves, nothing else. Jira Server/Data Center
// REST API v2 with a personal access token (Bearer). Creating, editing and commenting are never
// done here: Claude drafts those and only acts after the person approves (skills/jira-sync).

// Per call, and never past the hook's deadline: the hook must finish (and say why) well inside
// Claude Code's hook timeout, so a slow Jira never stalls the session.
const TIMEOUT_MS = 3_000;
const DONE = new Set(['resolved', 'closed', 'rejected', 'done']);
/** A resolution that means the work was done: "Done", "Fixed", or both joined ("Done/Fixed"). */
const DONE_RESOLUTION = /^\s*(done|fixed)(\s*[/,&]\s*(done|fixed))?\s*$/i;

export class JiraError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** What went wrong with a request that got no HTTP answer, in words a person can act on. fetch wraps
 *  the cause: a socket error carries a code (ECONNREFUSED, ENOTFOUND, a certificate code), a refused
 *  redirect and a timeout don't. */
function networkReason(err) {
  const cause = err?.cause;
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError') return 'timed out';
  if (/redirect/i.test(cause?.message ?? '')) return 'it redirects: set JIRA_URL to the https address';
  const code = cause?.code ?? cause?.errors?.[0]?.code;
  if (code && /CERT|SELF_SIGNED|UNABLE_TO_VERIFY/.test(code)) return `${code}: point NODE_EXTRA_CA_CERTS at your company's CA bundle`;
  return code || cause?.message || err?.message || 'network error';
}

/** A client from JIRA_URL and the token (JIRA_AUTOMATION_TOKEN, a token made for this automation, else
 *  JIRA_PERSONAL_TOKEN, the one the Jira MCP server reads), or null when the URL or both tokens are unset. No call starts or
 *  runs past `deadline` (epoch ms), when given. */
export function jiraFromEnv(env = process.env, { deadline } = {}) {
  const base = String(env.JIRA_URL ?? '').trim().replace(/\/+$/, '');
  const token = String(env.JIRA_AUTOMATION_TOKEN || env.JIRA_PERSONAL_TOKEN || '').trim();
  if (!base || !token) return null;

  async function call(method, path, body) {
    const left = deadline ? deadline - Date.now() : TIMEOUT_MS;
    if (left <= 0) throw new JiraError('timed out', 0);
    let res;
    try {
      res = await fetch(`${base}${path}`, {
        method,
        headers: { authorization: `Bearer ${token}`, accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(Math.min(TIMEOUT_MS, left)),
        redirect: 'error',
      });
    } catch (err) {
      throw new JiraError(networkReason(err), 0);
    }
    if (!res.ok) throw new JiraError(`HTTP ${res.status}`, res.status);
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  return {
    myself: () => call('GET', '/rest/api/2/myself'),
    async issue(key) {
      const r = await call('GET', `/rest/api/2/issue/${encodeURIComponent(key)}?fields=status,assignee`);
      const a = r?.fields?.assignee;
      return { status: r?.fields?.status?.name ?? '', category: r?.fields?.status?.statusCategory?.key ?? '', assignee: a ? { name: a.name, key: a.key } : null };
    },
    async transitions(key) {
      const r = await call('GET', `/rest/api/2/issue/${encodeURIComponent(key)}/transitions?expand=transitions.fields`);
      return (r?.transitions ?? []).map((t) => ({ id: String(t.id), name: t.name, to: t.to?.name ?? '', fields: t.fields ?? {} }));
    },
    transition: (key, id, fields) =>
      call('POST', `/rest/api/2/issue/${encodeURIComponent(key)}/transitions`, { transition: { id }, ...(fields ? { fields } : {}) }),
  };
}

const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

/**
 * Move `key` to `target` ('In Progress' | 'Resolved') if, and only if:
 * - it isn't there or past it already;
 * - it is assigned to the token's user, or unassigned;
 * - Jira offers a transition to `target` directly from its current status.
 * A Resolution the transition requires is its default, else "Done" if offered, else a done-type
 * name ("Fixed", "Done/Fixed": Jira sites name it differently); with none of them, nothing moves. Never comments.
 *
 * Returns { moved, reason, status, resolution? }: reason is 'moved' | 'already' | 'not-mine' |
 * 'no-direct-transition' | 'needs-resolution' | 'unreachable' | 'unauthorized' | 'no-such-issue'.
 */
export async function moveStatus(client, key, target) {
  try {
    const issue = await client.issue(key);
    const status = issue.status;
    const isDone = issue.category === 'done' || DONE.has(status.toLowerCase());
    if (target === 'In Progress' ? issue.category !== 'new' || isDone : isDone) {
      return { moved: false, reason: 'already', status };
    }
    if (issue.assignee) {
      const me = await client.myself();
      if (!same(issue.assignee.name, me?.name) && !same(issue.assignee.key, me?.key)) {
        return { moved: false, reason: 'not-mine', status };
      }
    }
    const t = (await client.transitions(key)).find((x) => same(x.to, target) || same(x.name, target));
    if (!t) return { moved: false, reason: 'no-direct-transition', status };
    let fields;
    const res = t.fields?.resolution;
    if (res?.required) {
      const offered = (res.allowedValues ?? []).map((v) => v.name);
      const name = res.defaultValue?.name ?? offered.find((n) => same(n, 'Done')) ?? offered.find((n) => DONE_RESOLUTION.test(n));
      if (!name) return { moved: false, reason: 'needs-resolution', status };
      fields = { resolution: { name } };
    }
    await client.transition(key, t.id, fields);
    return { moved: true, reason: 'moved', status: target, ...(fields ? { resolution: fields.resolution.name } : {}) };
  } catch (err) {
    if (err instanceof JiraError && (err.status === 401 || err.status === 403)) return { moved: false, reason: 'unauthorized' };
    if (err instanceof JiraError && err.status === 404) return { moved: false, reason: 'no-such-issue' };
    return { moved: false, reason: 'unreachable', error: err?.message ?? String(err) };
  }
}
