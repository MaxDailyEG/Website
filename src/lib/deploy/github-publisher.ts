import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { getRepository } from "@/lib/database/repository";
import { isSupabaseConfigured } from "@/lib/database/supabase-adapter";

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const DEPLOY_CONFIG_PATH = path.join(DATA_DIR, "deploy-config.json");
const DEPLOY_SSH_KEY_PATH = path.join(DATA_DIR, "deploy_key");
const PUBLISHED_SNAPSHOT_PATH = path.join(ROOT, "src", "data", "published-store.json");

export type DeployAuthMode = "token" | "ssh_key";

export interface DeployConfigStored {
  repoUrl: string;
  branch: string;
  liveSiteUrl: string;
  authMode: DeployAuthMode;
  githubToken?: string;
  lastPublishedAt?: string;
  lastCommitSha?: string;
}

export interface DeployConfigPublic {
  repoUrl: string;
  branch: string;
  liveSiteUrl: string;
  authMode: DeployAuthMode;
  hasToken: boolean;
  envTokenConfigured: boolean;
  hasSshKey: boolean;
  isServerless: boolean;
  lastPublishedAt?: string;
  lastCommitSha?: string;
}

const DEFAULT_DEPLOY_CONFIG: DeployConfigStored = {
  repoUrl: "https://github.com/MaxDailyEG/Website.git",
  branch: "main",
  liveSiteUrl: "https://maxdailyeg.github.io/Website/",
  authMode: "token",
};

function isReadOnlyFs(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function getEnvGithubToken(): string {
  return (process.env.GITHUB_TOKEN || process.env.GITHUB_DEPLOY_TOKEN || "").trim();
}

function ensureDataDir() {
  if (isReadOnlyFs()) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDeployConfig(): DeployConfigStored {
  if (!isReadOnlyFs()) {
    ensureDataDir();
    if (fs.existsSync(DEPLOY_CONFIG_PATH)) {
      try {
        const raw = JSON.parse(
          fs.readFileSync(DEPLOY_CONFIG_PATH, "utf8")
        ) as Partial<DeployConfigStored>;
        return {
          ...DEFAULT_DEPLOY_CONFIG,
          ...raw,
        };
      } catch {
        // Fallback to defaults
      }
    }
  }
  return { ...DEFAULT_DEPLOY_CONFIG };
}

export function getPublicDeployConfig(): DeployConfigPublic {
  const cfg = readDeployConfig();
  const envToken = getEnvGithubToken();
  const serverless = isReadOnlyFs() || isSupabaseConfigured();
  return {
    repoUrl: cfg.repoUrl,
    branch: cfg.branch,
    liveSiteUrl: cfg.liveSiteUrl,
    authMode: serverless ? "token" : cfg.authMode,
    hasToken: Boolean((cfg.githubToken && cfg.githubToken.trim()) || envToken),
    envTokenConfigured: Boolean(envToken),
    hasSshKey: !isReadOnlyFs() && fs.existsSync(DEPLOY_SSH_KEY_PATH),
    isServerless: serverless,
    lastPublishedAt: cfg.lastPublishedAt,
    lastCommitSha: cfg.lastCommitSha,
  };
}

export function saveDeployConfig(input: {
  repoUrl?: string;
  branch?: string;
  liveSiteUrl?: string;
  authMode?: DeployAuthMode;
  githubToken?: string;
  sshPrivateKey?: string;
}): DeployConfigPublic {
  if (isReadOnlyFs()) {
    throw new Error(
      "On Vercel, set GITHUB_TOKEN directly in Vercel Project Settings → Environment Variables for security."
    );
  }
  ensureDataDir();
  const current = readDeployConfig();
  const next: DeployConfigStored = {
    ...current,
    repoUrl: input.repoUrl?.trim() || current.repoUrl,
    branch: input.branch?.trim() || current.branch,
    liveSiteUrl: input.liveSiteUrl?.trim() || current.liveSiteUrl,
    authMode: input.authMode || current.authMode,
    githubToken:
      input.githubToken && input.githubToken.trim().length > 0
        ? input.githubToken.trim()
        : current.githubToken,
  };
  fs.writeFileSync(DEPLOY_CONFIG_PATH, JSON.stringify(next, null, 2), "utf8");

  if (input.sshPrivateKey && input.sshPrivateKey.trim().length > 0) {
    const normalizedKey = `${input.sshPrivateKey.trim().replace(/\r\n/g, "\n")}\n`;
    fs.writeFileSync(DEPLOY_SSH_KEY_PATH, normalizedKey, { encoding: "utf8", mode: 0o600 });
  }

  return getPublicDeployConfig();
}

function parseGithubOwnerRepo(repoUrl: string): { owner: string; repo: string } {
  const match = repoUrl.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?\/?$/i);
  if (match) {
    return { owner: match[1], repo: match[2] };
  }
  return { owner: "MaxDailyEG", repo: "Website" };
}

function toSshRemoteUrl(repoUrl: string): string {
  const { owner, repo } = parseGithubOwnerRepo(repoUrl);
  return `ssh://git@ssh.github.com:443/${owner}/${repo}.git`;
}

function toHttpsTokenUrl(repoUrl: string, token: string): string {
  const cleaned = repoUrl.replace(/^https?:\/\/([^@]+@)?/i, "");
  return `https://x-access-token:${token}@${cleaned}`;
}

async function runGit(args: string[], extraEnv?: Record<string, string>) {
  return execFileAsync("git", args, {
    cwd: ROOT,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: "0",
      ...extraEnv,
    },
    timeout: 45000,
  });
}

function stripExportTimestamp(jsonText: string): string {
  try {
    const obj = JSON.parse(jsonText) as Record<string, unknown>;
    delete obj.exportedAt;
    return JSON.stringify(obj);
  } catch {
    return jsonText;
  }
}

async function publishViaGithubRestApi(
  cfg: DeployConfigStored,
  token: string,
  snapshotJson: string
): Promise<{
  commitSha: string;
  changed: boolean;
  liveSiteUrl: string;
  publishedAt: string;
}> {
  const { owner, repo } = parseGithubOwnerRepo(cfg.repoUrl);
  const branch = cfg.branch || "main";
  const filePath = "src/data/published-store.json";
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "MaxDaily-Admin-Publisher",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  let existingSha: string | undefined;
  let existingNormalized = "";
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
  });

  if (getRes.ok) {
    const existing = (await getRes.json()) as {
      sha?: string;
      content?: string;
      encoding?: string;
    };
    existingSha = existing.sha;
    if (existing.content && existing.encoding === "base64") {
      const decoded = Buffer.from(existing.content.replace(/\n/g, ""), "base64").toString("utf8");
      existingNormalized = stripExportTimestamp(decoded);
    }
  } else if (getRes.status !== 404) {
    const errBody = await getRes.text();
    throw new Error(`GitHub API read error (${getRes.status}): ${errBody.slice(0, 180)}`);
  }

  const nextNormalized = stripExportTimestamp(snapshotJson);
  const publishedAt = new Date().toISOString();

  if (existingSha && existingNormalized === nextNormalized) {
    return {
      commitSha: existingSha.slice(0, 7),
      changed: false,
      liveSiteUrl: cfg.liveSiteUrl,
      publishedAt,
    };
  }

  const stamp = publishedAt.replace("T", " ").slice(0, 19);
  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: `publish: live admin update (${stamp} UTC)`,
      content: Buffer.from(snapshotJson, "utf8").toString("base64"),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errJson = (await putRes.json().catch(() => ({}))) as { message?: string };
    throw new Error(
      errJson.message || `GitHub API commit failed (HTTP ${putRes.status}). Verify GITHUB_TOKEN permissions (Contents: Read & Write).`
    );
  }

  const putData = (await putRes.json()) as { commit?: { sha?: string } };
  const commitSha = (putData.commit?.sha || existingSha || "synced").slice(0, 7);

  return {
    commitSha,
    changed: true,
    liveSiteUrl: cfg.liveSiteUrl,
    publishedAt,
  };
}

export async function publishAdminChangesToGithub(): Promise<{
  commitSha: string;
  changed: boolean;
  liveSiteUrl: string;
  publishedAt: string;
}> {
  const cfg = readDeployConfig();
  const token = (getEnvGithubToken() || cfg.githubToken || "").trim();
  const hasSshKey = !isReadOnlyFs() && fs.existsSync(DEPLOY_SSH_KEY_PATH);
  const useRestApi = isReadOnlyFs() || isSupabaseConfigured() || (Boolean(token) && cfg.authMode === "token");

  // 1. Export clean storefront snapshot from the active repository (Supabase or local)
  const store = await getRepository().getAdminStore();
  const snapshot = {
    settings: store.settings,
    panels: store.panels,
    categories: store.categories,
    products: store.products,
    extras: store.extras,
    insidePosts: store.insidePosts,
    exportedAt: new Date().toISOString(),
  };
  const snapshotJson = JSON.stringify(snapshot, null, 2);

  if (useRestApi) {
    if (!token) {
      throw new Error(
        "GITHUB_TOKEN is not configured on this server. Add GITHUB_TOKEN (Contents: Read & Write for MaxDailyEG/Website) in Vercel Environment Variables."
      );
    }
    const result = await publishViaGithubRestApi(cfg, token, snapshotJson);
    if (!isReadOnlyFs()) {
      try {
        fs.writeFileSync(PUBLISHED_SNAPSHOT_PATH, snapshotJson, "utf8");
        ensureDataDir();
        fs.writeFileSync(
          DEPLOY_CONFIG_PATH,
          JSON.stringify(
            {
              ...cfg,
              lastPublishedAt: result.publishedAt,
              lastCommitSha: result.commitSha,
            },
            null,
            2
          ),
          "utf8"
        );
      } catch {
        // Ignore read-only guards
      }
    }
    return result;
  }

  if (cfg.authMode === "ssh_key" && !hasSshKey) {
    throw new Error(
      "SSH Deploy Key is not configured. Open Brand & Site CMS → GitHub Live Publish to paste your SSH private key."
    );
  }
  if (cfg.authMode === "token" && !token) {
    throw new Error(
      "GitHub Token is not configured. Open Brand & Site CMS → GitHub Live Publish to add your token or SSH Deploy Key."
    );
  }

  // Local git CLI fallback (pushes both published-store.json and any local public/uploads/*.webp)
  fs.writeFileSync(PUBLISHED_SNAPSHOT_PATH, snapshotJson, "utf8");
  await runGit(["add", "-f", "src/data/published-store.json"]);
  const uploadsDir = path.join(ROOT, "public", "uploads");
  if (fs.existsSync(uploadsDir) && fs.readdirSync(uploadsDir).length > 0) {
    await runGit(["add", "-f", "public/uploads"]);
  }

  let hasStagedChanges = false;
  try {
    await runGit(["diff", "--cached", "--quiet"]);
  } catch {
    hasStagedChanges = true;
  }

  if (hasStagedChanges) {
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 19);
    await runGit(["commit", "-m", `publish: live admin update (${stamp} UTC)`]);
  }

  if (cfg.authMode === "ssh_key") {
    const sshUrl = toSshRemoteUrl(cfg.repoUrl);
    const keyPosix = DEPLOY_SSH_KEY_PATH.replace(/\\/g, "/");
    await runGit(["push", sshUrl, `HEAD:${cfg.branch}`], {
      GIT_SSH_COMMAND: `ssh -i "${keyPosix}" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new`,
    });
  } else {
    const httpsUrl = toHttpsTokenUrl(cfg.repoUrl, token);
    await runGit(["-c", "credential.helper=", "push", httpsUrl, `HEAD:${cfg.branch}`]);
  }

  const { stdout: shaOut } = await runGit(["rev-parse", "--short", "HEAD"]);
  const commitSha = shaOut.trim();
  const publishedAt = new Date().toISOString();

  ensureDataDir();
  fs.writeFileSync(
    DEPLOY_CONFIG_PATH,
    JSON.stringify(
      {
        ...cfg,
        lastPublishedAt: publishedAt,
        lastCommitSha: commitSha,
      },
      null,
      2
    ),
    "utf8"
  );

  return {
    commitSha,
    changed: hasStagedChanges,
    liveSiteUrl: cfg.liveSiteUrl,
    publishedAt,
  };
}
