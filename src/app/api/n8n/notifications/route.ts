import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let lastChecked = new Date().toISOString();

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      // Send initial heartbeat
      controller.enqueue(encoder.encode(': heartbeat\n\n'));

      const poll = async () => {
        try {
          const { data: notifications } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .eq('read', false)
            .gt('created_at', lastChecked)
            .order('created_at', { ascending: true });

          if (notifications && notifications.length > 0) {
            for (const notification of notifications) {
              const sseData = `data: ${JSON.stringify(notification)}\n\n`;
              controller.enqueue(encoder.encode(sseData));
            }
            lastChecked = notifications[notifications.length - 1].created_at;
          }
        } catch {
          // Connection may have been closed, ignore errors
        }
      };

      // Poll every 5 seconds
      const interval = setInterval(poll, 5000);

      // Run initial poll immediately
      await poll();

      // Clean up when the stream is cancelled
      const cleanup = () => {
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          // Controller may already be closed
        }
      };

      // Store cleanup on the controller for cancellation
      (controller as unknown as Record<string, () => void>)._cleanup = cleanup;
    },
    cancel() {
      // Stream was cancelled by the client
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { title: string; message: string; type?: string; action_url?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { title, message, type, action_url } = body;

  if (!title || !message) {
    return Response.json(
      { error: 'Missing required fields: title, message' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: user.id,
      title,
      message,
      type: type || 'info',
      source: 'system',
      read: false,
      action_url: action_url || null,
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
}
