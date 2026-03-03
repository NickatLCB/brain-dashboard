import { NextRequest } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import fs from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  // Authenticate via shared secret
  const secret = request.headers.get('X-N8N-Secret');
  if (!secret || secret !== process.env.N8N_WEBHOOK_SECRET) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServiceClient();

  let body: { event: string; user_email: string; payload: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { event, user_email, payload } = body;

  if (!event || !user_email || !payload) {
    return Response.json(
      { error: 'Missing required fields: event, user_email, payload' },
      { status: 400 }
    );
  }

  // Look up the user by email
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', user_email)
    .single();

  if (profileError || !profile) {
    return Response.json({ error: 'User not found' }, { status: 404 });
  }

  const userId = profile.id;

  try {
    let entityType = '';
    let entityId = '';
    let entityTitle = '';

    switch (event) {
      case 'todo.create': {
        const { data, error } = await supabase
          .from('todos')
          .insert({
            user_id: userId,
            title: payload.title as string,
            description: payload.description as string || '',
            priority: payload.priority as number || 0,
            scope: payload.scope as string || 'daily',
            due_date: payload.due_date as string || null,
            completed: false,
            archived: false,
          })
          .select()
          .single();
        if (error) throw error;
        entityType = 'todo';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      case 'todo.complete': {
        const { data, error } = await supabase
          .from('todos')
          .update({
            completed: true,
            completed_at: new Date().toISOString(),
          })
          .eq('user_id', userId)
          .eq('title', payload.title as string)
          .select()
          .single();
        if (error) throw error;
        entityType = 'todo';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      case 'reminder.create': {
        const { data, error } = await supabase
          .from('reminders')
          .insert({
            user_id: userId,
            title: payload.title as string,
            description: payload.description as string || '',
            remind_at: payload.remind_at as string,
            is_recurring: payload.is_recurring as boolean || false,
            recurrence_rule: payload.recurrence_rule as string || null,
            dismissed: false,
          })
          .select()
          .single();
        if (error) throw error;
        entityType = 'reminder';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      case 'note.updated': {
        const { data, error } = await supabase
          .from('notes_metadata')
          .upsert(
            {
              user_id: userId,
              brain_file_path: payload.brain_file_path as string,
              title: payload.title as string,
              summary: payload.summary as string || '',
              last_synced_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,brain_file_path' }
          )
          .select()
          .single();
        if (error) throw error;
        entityType = 'note';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      case 'notification.push': {
        const { data, error } = await supabase
          .from('notifications')
          .insert({
            user_id: userId,
            title: payload.title as string,
            message: payload.message as string,
            type: payload.type as string || 'info',
            source: 'n8n',
            read: false,
          })
          .select()
          .single();
        if (error) throw error;
        entityType = 'notification';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      case 'file.added': {
        const { data, error } = await supabase
          .from('file_refs')
          .insert({
            user_id: userId,
            name: payload.name as string,
            file_type: payload.file_type as string,
            url: payload.url as string || null,
            brain_file_path: payload.brain_file_path as string || null,
            description: payload.description as string || '',
            source: 'n8n',
          })
          .select()
          .single();
        if (error) throw error;
        entityType = 'file_ref';
        entityId = data.id;
        entityTitle = data.name;
        break;
      }

      case 'widget.create': {
        const widgetDir = path.join(process.cwd(), 'src/components/widgets/custom');
        await fs.mkdir(widgetDir, { recursive: true });

        // Write the .tsx file
        await fs.writeFile(
          path.join(widgetDir, payload.fileName as string),
          payload.sourceCode as string
        );

        // Update _registry.json
        const registryPath = path.join(widgetDir, '_registry.json');
        let registry: Record<string, unknown>[] = [];
        try {
          registry = JSON.parse(await fs.readFile(registryPath, 'utf-8'));
        } catch {
          // Registry doesn't exist yet, start fresh
        }
        registry = registry.filter((w: Record<string, unknown>) => w.id !== payload.id);
        registry.push({
          id: payload.id,
          name: payload.name,
          description: payload.description,
          icon: payload.icon || 'Puzzle',
          category: 'custom',
          fileName: payload.fileName,
          defaultSize: payload.defaultSize || { w: 4, h: 3 },
          minSize: { w: 2, h: 2 },
          maxSize: { w: 6, h: 6 },
          isCustom: true,
        });
        await fs.writeFile(registryPath, JSON.stringify(registry, null, 2));

        entityType = 'widget';
        entityId = payload.id as string;
        entityTitle = payload.name as string;
        break;
      }

      case 'goal.create': {
        const { data, error } = await supabase
          .from('goals')
          .insert({
            user_id: userId,
            title: payload.title as string,
            description: payload.description as string || '',
            scope: payload.scope as string || 'personal',
            target_date: payload.target_date as string || null,
            status: 'active',
            progress: 0,
          })
          .select()
          .single();
        if (error) throw error;
        entityType = 'goal';
        entityId = data.id;
        entityTitle = data.title;
        break;
      }

      default:
        return Response.json(
          { error: `Unknown event: ${event}` },
          { status: 400 }
        );
    }

    // Log activity
    await supabase.from('activity_log').insert({
      user_id: userId,
      action: event,
      entity_type: entityType,
      entity_id: entityId,
      entity_title: entityTitle,
      metadata: payload,
      source: 'n8n',
    });

    return Response.json({ ok: true, event });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return Response.json({ error: message }, { status: 500 });
  }
}
