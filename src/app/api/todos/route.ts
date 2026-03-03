import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  let query = supabase.from('todos').select('*');

  const scope = searchParams.get('scope');
  if (scope) query = query.eq('scope', scope);

  const completed = searchParams.get('completed');
  if (completed === 'true') query = query.eq('completed', true);
  if (completed === 'false') query = query.eq('completed', false);

  const goalId = searchParams.get('goal_id');
  if (goalId) query = query.eq('goal_id', goalId);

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
    .from('todos')
    .insert({ ...body, user_id: user.id })
    .select()
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data, { status: 201 });
}
