import { NextRequest, NextResponse } from 'next/server';
import { getLatestBuild, formatFileSize, formatBuiltAt } from '@/lib/builds';

export const revalidate = 60;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const platform = (searchParams.get('platform') || 'android') as 'android' | 'ios';

  const build = await getLatestBuild(platform);
  if (!build) {
    return NextResponse.json({ error: `No ${platform} build found` }, { status: 404 });
  }

  return NextResponse.json({
    version: build.version,
    versionCode: build.version_code,
    platform: build.platform,
    buildType: build.build_type,
    fileSize: formatFileSize(build.file_size),
    fileSizeBytes: build.file_size,
    builtAt: formatBuiltAt(build.built_at),
    builtAtRaw: build.built_at,
    downloadUrl: build.download_url,
    fileName: build.file_name,
    branch: build.branch,
    commitSha: build.commit_sha,
    changelog: build.changelog,
  });
}
