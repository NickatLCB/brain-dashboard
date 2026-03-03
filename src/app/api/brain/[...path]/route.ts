import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { readFile, writeFile, deleteFile } from '@/lib/brain/fs';

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('brain_directory')
    .eq('id', user.id)
    .single();
  if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

  const { path: pathSegments } = await context.params;
  const relativePath = pathSegments.join('/');
  const scope = request.nextUrl.searchParams.get('scope');
  const userDir = scope === 'shared' ? 'shared' : profile.brain_directory;

  try {
    const file = await readFile(userDir, relativePath);
    return Response.json(file);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to read file';
    if (message === 'Path traversal detected') {
      return Response.json({ error: 'Invalid path' }, { status: 400 });
    }
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return Response.json({ error: 'File not found' }, { status: 404 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('brain_directory')
    .eq('id', user.id)
    .single();
  if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

  const { path: pathSegments } = await context.params;
  const relativePath = pathSegments.join('/');

  const body = await request.json();
  const { content, scope } = body as { content: string; scope?: 'shared' };

  if (content === undefined) {
    return Response.json({ error: 'content is required' }, { status: 400 });
  }

  const userDir = scope === 'shared' ? 'shared' : profile.brain_directory;

  try {
    await writeFile(userDir, relativePath, content);
    return Response.json({ success: true, path: relativePath });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update file';
    if (message === 'Path traversal detected') {
      return Response.json({ error: 'Invalid path' }, { status: 400 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('brain_directory')
    .eq('id', user.id)
    .single();
  if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

  const { path: pathSegments } = await context.params;
  const relativePath = pathSegments.join('/');
  const scope = request.nextUrl.searchParams.get('scope');
  const userDir = scope === 'shared' ? 'shared' : profile.brain_directory;

  try {
    await deleteFile(userDir, relativePath);
    return Response.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete file';
    if (message === 'Path traversal detected') {
      return Response.json({ error: 'Invalid path' }, { status: 400 });
    }
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return Response.json({ error: 'File not found' }, { status: 404 });
    }
    return Response.json({ error: message }, { status: 500 });
  }
}
