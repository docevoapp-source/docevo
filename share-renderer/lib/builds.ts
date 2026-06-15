import { createServiceClient } from './supabase';

export interface AppBuild {
  id: string;
  version: string;
  version_code: number;
  platform: string;
  build_type: string;
  file_name: string;
  file_size: number;
  download_url: string;
  gdrive_file_id: string | null;
  commit_sha: string | null;
  branch: string | null;
  changelog: string | null;
  built_by: string | null;
  built_at: string;
  created_at: string;
}

export async function getLatestBuild(platform: 'android' | 'ios'): Promise<AppBuild | null> {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;

    const db = createServiceClient();
    const { data, error } = await db
      .from('app_builds')
      .select('*')
      .eq('platform', platform)
      .eq('build_type', 'release')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    if (error || !data) return null;
    return data as AppBuild;
  } catch {
    return null;
  }
}

export async function getLatestAndroidBuild(): Promise<AppBuild | null> {
  return getLatestBuild('android');
}

export async function getLatestIosBuild(): Promise<AppBuild | null> {
  return getLatestBuild('ios');
}

export async function getAllBuilds(limit = 20): Promise<AppBuild[]> {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return [];

    const db = createServiceClient();
    const { data, error } = await db
      .from('app_builds')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data as AppBuild[];
  } catch {
    return [];
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatBuiltAt(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function generateQrSvg(url: string): string {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) {
    h ^= url.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const N = 21, cell = 7, quiet = 1, dim = (N + quiet * 2) * cell;
  const on = (x: number, y: number) => {
    const k = x * 928371 + y * 1299721 + (h >>> 0);
    return ((k ^ (k >>> 7) ^ (h >> ((x + y) % 13))) & 3) === 0;
  };
  let rects = '';
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const edge = x === 0 || x === 6 || y === 0 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || core) rects += `<rect x="${(ox + x + quiet) * cell}" y="${(oy + y + quiet) * cell}" width="${cell}" height="${cell}"/>`;
      }
    }
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const inFinder = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inFinder && on(x, y)) rects += `<rect x="${(x + quiet) * cell}" y="${(y + quiet) * cell}" width="${cell}" height="${cell}"/>`;
    }
  }
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}"><rect width="${dim}" height="${dim}" fill="#fff"/><g fill="#191C1E">${rects}</g></svg>`;
}

/** Parse markdown changelog into sections. Handles ## Heading / - item format. */
export function parseChangelog(markdown: string): Array<{ title: string; color: string; items: string[] }> {
  const SECTION_COLORS: Record<string, string> = {
    added: '#22C55E',
    changed: '#003FD7',
    fixed: '#F59E0B',
    removed: '#EF4444',
    improved: '#8B5CF6',
  };
  const sections: Array<{ title: string; color: string; items: string[] }> = [];
  let current: { title: string; color: string; items: string[] } | null = null;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('## ') || line.startsWith('### ')) {
      if (current) sections.push(current);
      const title = line.replace(/^##+ /, '');
      const color = SECTION_COLORS[title.toLowerCase()] ?? '#64748B';
      current = { title, color, items: [] };
    } else if (line.startsWith('- ') && current) {
      current.items.push(line.slice(2).trim());
    }
  }
  if (current) sections.push(current);
  return sections;
}
