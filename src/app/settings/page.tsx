'use client';

import { useEffect, useState, useCallback } from 'react';
import { Moon, Sun, User, FolderOpen, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '@/lib/context/auth-context';
import { createClient } from '@/lib/supabase/client';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type ConnectionStatus = 'checking' | 'connected' | 'disconnected';

export default function SettingsPage() {
  const { user, profile } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<ConnectionStatus>('checking');
  const [brainStatus, setBrainStatus] = useState<ConnectionStatus>('checking');

  // Initialize dark mode from the current HTML class
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, []);

  // Toggle dark mode
  const handleDarkModeToggle = (checked: boolean) => {
    setDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Check Supabase connection
  const checkSupabase = useCallback(async () => {
    setSupabaseStatus('checking');
    try {
      const supabase = createClient();
      const { error } = await supabase.from('profiles').select('id').limit(1);
      setSupabaseStatus(error ? 'disconnected' : 'connected');
    } catch {
      setSupabaseStatus('disconnected');
    }
  }, []);

  // Check Brain directory access
  const checkBrainDir = useCallback(async () => {
    setBrainStatus('checking');
    try {
      const res = await fetch('/api/brain');
      setBrainStatus(res.ok ? 'connected' : 'disconnected');
    } catch {
      setBrainStatus('disconnected');
    }
  }, []);

  useEffect(() => {
    checkSupabase();
    checkBrainDir();
  }, [checkSupabase, checkBrainDir]);

  const statusBadge = (status: ConnectionStatus) => {
    switch (status) {
      case 'checking':
        return <Badge variant="secondary">Checking...</Badge>;
      case 'connected':
        return (
          <Badge variant="default" className="bg-green-600 hover:bg-green-600">
            <Wifi className="mr-1 h-3 w-3" />
            Connected
          </Badge>
        );
      case 'disconnected':
        return (
          <Badge variant="destructive">
            <WifiOff className="mr-1 h-3 w-3" />
            Disconnected
          </Badge>
        );
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences.
          </p>
        </div>

        {/* User Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Profile
            </CardTitle>
            <CardDescription>
              Your account information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="display-name">Display Name</Label>
              <Input
                id="display-name"
                value={profile?.display_name ?? ''}
                readOnly
                className="bg-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={user?.email ?? ''}
                readOnly
                className="bg-muted"
              />
            </div>
          </CardContent>
        </Card>

        {/* Brain Directory */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Brain Directory
            </CardTitle>
            <CardDescription>
              The file system path where your brain notes are stored.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <Label htmlFor="brain-dir">Directory Path</Label>
              <Input
                id="brain-dir"
                value={profile?.brain_directory ?? 'Not configured'}
                readOnly
                className="bg-muted font-mono text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the look and feel of the dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5" />
                )}
                <div>
                  <Label htmlFor="dark-mode">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Toggle between light and dark themes.
                  </p>
                </div>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={handleDarkModeToggle}
              />
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Connection Status */}
        <Card>
          <CardHeader>
            <CardTitle>Connection Status</CardTitle>
            <CardDescription>
              Status of external service connections.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Supabase</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'Not configured'}
                </p>
              </div>
              {statusBadge(supabaseStatus)}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Brain Directory</p>
                <p className="text-xs text-muted-foreground">
                  File system access via /api/brain
                </p>
              </div>
              {statusBadge(brainStatus)}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
