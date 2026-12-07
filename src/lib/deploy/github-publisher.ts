import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { localAdapter } from "@/lib/database/local-adapter";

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
  hasSshKey: boolean;
  lastPublishedAt?: string;
  lastCommitSha?: string;
}

const DEFAULT_DEPLOY_CONFIG: DeployConfigStored = {
  repoUrl: "https://github.com/MaxDailyEG/Website.git",
  branch: "main",
  liveSiteUrl: "https://maxdailyeg.github.io/Website/",
  authMode: "token",
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDeployConfig(): DeployConfigStored {
  ensureDataDir();
  if (!fs.existsSync(DEPLOY_CONFIG_PATH)) {
    return { ...DEFAULT_DEPLOY_CONFIG };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(DEPLOY_CONFIG_PATH, "utf8")) as Partial<DeployConfigStored>;
    return {
      ...DEFAULT_DEPLOY_CONFIG,
      ...raw,
    };
  } catch {
    return { ...DEFAULT_DEPLOY_CONFIG };
  }
}

export function getPublicDeployConfig(): DeployConfigPublic {
  const cfg = readDeployConfig();
  const envToken = process.env.GITHUB_DEPLOY_TOKEN?.trim();
  return {
    repoUrl: cfg.repoUrl,
    branch: cfg.branch,
    liveSiteUrl: cfg.liveSiteUrl,
    authMode: cfg.authMode,
    hasToken: Boolean((cfg.githubToken && cfg.githubToken.trim()) || envToken),
    hasSshKey: fs.existsSync(DEPLOY_SSH_KEY_PATH),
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

function toSshRemoteUrl(repoUrl: string): string {
  const httpsMatch = repoUrl.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i);
  if (httpsMatch) {
    return `ssh://git@ssh.github.com:443/${httpsMatch[1]}/${httpsMatch[2]}.git`;
  }
  return repoUrl;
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

export async function publishAdminChangesToGithub(): Promise<{
  commitSha: string;
  changed: boolean;
  liveSiteUrl: string;
  publishedAt: string;
}> {
  const cfg = readDeployConfig();
  const token = (cfg.githubToken || process.env.GITHUB_DEPLOY_TOKEN || "").trim();
  const hasSshKey = fs.existsSync(DEPLOY_SSH_KEY_PATH);

  if (cfg.authMode === "token" && !token) {
    throw new Error(
      "GitHub Token is not configured. Open Brand & Site CMS → GitHub Live Publish to add your token or SSH Deploy Key."
    );
  }
  if (cfg.authMode === "ssh_key" && !hasSshKey) {
    throw new Error(
      "SSH Deploy Key is not configured. Open Brand & Site CMS → GitHub Live Publish to paste your SSH private key."
    );
  }

  // 1. Export clean storefront snapshot (no secrets, no admin logs)
  const store = await localAdapter.getAdminStore();
  const snapshot = {
    settings: store.settings,
    panels: store.panels,
    categories: store.categories,
    products: store.products,
    extras: store.extras,
    insidePosts: store.insidePosts,
    exportedAt: new Date().toISOString(),
  };
  fs.writeFileSync(PUBLISHED_SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2), "utf8");

  // 2. Stage published snapshot + any uploaded WebP assets
  await runGit(["add", "-f", "src/data/published-store.json"]);
  const uploadsDir = path.join(ROOT, "public", "uploads");
  if (fs.existsSync(uploadsDir) && fs.readdirSync(uploadsDir).length > 0) {
    await runGit(["add", "-f", "public/uploads"]);
  }

  // 3. Check if anything actually changed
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

  // 4. Push to configured GitHub repository using Deploy Key or Token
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
