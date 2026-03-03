import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { listFiles, writeFile } from '@/lib/brain/fs';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('brain_directory')
    .eq('id', user.id)
    .single();
  if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

  const searchParams = request.nextUrl.searchParams;
  const relativePath = searchParams.get('path') || '.';
  const recursive = searchParams.get('recursive') === 'true';
  const scope = searchParams.get('scope');

  const userDir = scope === 'shared' ? 'shared' : profile.brain_directory;

  try {
    const files = await listFiles(userDir, relativePath, recursive);
    return Response.json(files);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list files';
    if (message === 'Path traversal detected') {
      return Response.json({ error: 'Invalid path' }, { status: 400 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('brain_directory')
    .eq('id', user.id)
    .single();
  if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

  const body = await request.json();
  const { path: filePath, content, scope } = body as {
    path: string;
    content: string;
    scope?: 'shared';
  };

  if (!filePath || content === undefined) {
    return Response.json({ error: 'path and content are required' }, { status: 400 });
  }

  const userDir = scope === 'shared' ? 'shared' : profile.brain_directory;

  try {
    await writeFile(userDir, filePath, content);
    return Response.json({ success: true, path: filePath }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create file';
    if (message === 'Path traversal detected') {
      return Response.json({ error: 'Invalid path' }, { status: 400 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}
