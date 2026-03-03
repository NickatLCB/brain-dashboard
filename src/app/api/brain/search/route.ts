import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { searchFiles } from '@/lib/brain/fs';
import type { BrainSearchResult } from '@/lib/types';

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
  const query = searchParams.get('q');
  const ext = searchParams.get('ext') || undefined;
  const scope = searchParams.get('scope') || 'own';

  if (!query) {
    return Response.json({ error: 'q (search query) is required' }, { status: 400 });
  }

  try {
    let results: BrainSearchResult[] = [];

    if (scope === 'own' || scope === 'all') {
      const ownResults = await searchFiles(profile.brain_directory, query, ext);
      results = results.concat(ownResults);
    }

    if (scope === 'shared' || scope === 'all') {
      const sharedResults = await searchFiles('shared', query, ext);
      // Prefix shared results paths so the client can distinguish them
      const prefixed = sharedResults.map((r) => ({
        ...r,
        path: `shared/${r.path}`,
      }));
      results = results.concat(prefixed);
    }

    return Response.json(results);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Search failed';
    return Response.json({ error: message }, { status: 500 });
  }
}
