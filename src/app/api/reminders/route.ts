import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  let query = supabase.from('reminders').select('*');

  const upcoming = searchParams.get('upcoming');
  if (upcoming === 'true') {
    query = query.gt('remind_at', new Date().toISOString());
  }

  const dismissed = searchParams.get('dismissed');
  if (dismissed === 'true') query = query.eq('dismissed', true);
  if (dismissed === 'false') query = query.eq('dismissed', false);

  query = query.order('created_at', { ascending: false });

  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { data, error } = await supabase
    .from('reminders')
    .insert({ ...body, user_id: user.id })
    .select()
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data, { status: 201 });
}
