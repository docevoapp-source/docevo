import { NextResponse } from 'next/server';
import { getLatestAndroidBuild, formatFileSize, formatBuiltAt } from '@/lib/builds';

export const dynamic = 'force-dynamic';

export async function GET() {
  const build = await getLatestAndroidBuild();
  if (!build) {
    return NextResponse.json({ error: 'No build found' }, { status: 404 });
  }
  return NextResponse.json({
    version: build.version,
    fileSize: formatFileSize(build.file_size),
    builtAt: formatBuiltAt(build.built_at),
    downloadUrl: build.download_url,
    fileName: build.file_name,
    branch: build.branch,
    commitSha: build.commit_sha,
    changelog: build.changelog,
  });
}
