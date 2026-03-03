import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('dashboard_layouts')
    .select('*')
    .eq('is_active', true)
    .single();

  if (error || !data) {
    // Return a default empty layout if none exists
    return Response.json({
      id: null,
      user_id: user.id,
      name: 'default',
      layout: [],
      is_active: true,
    });
  }

  return Response.json(data);
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  // Try to update existing active layout
  const { data: existing } = await supabase
    .from('dashboard_layouts')
    .select('id')
    .eq('is_active', true)
    .single();

  if (existing) {
    const { data, error } = await supabase
      .from('dashboard_layouts')
      .update({ layout: body.layout })
      .eq('id', existing.id)
      .select()
      .single();
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json(data);
  }

  // Create new layout if none exists
  const { data, error } = await supabase
    .from('dashboard_layouts')
    .insert({
      user_id: user.id,
      name: 'default',
      layout: body.layout,
      is_active: true,
    })
    .select()
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data, { status: 201 });
}
