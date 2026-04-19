import React from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';
import { Separator } from '../ui/separator';

const featureList: { key: keyof typeof import('../../types/settings').defaultFeatureFlags; label: string; description: string }[] = [
  { key: 'projects', label: 'Projects', description: 'Organize todos into projects' },
  { key: 'priorities', label: 'Priority Levels', description: 'Set priority on todos (P1-P4)' },
  { key: 'tags', label: 'Tags', description: 'Add custom tags to todos' },
  { key: 'dueDates', label: 'Due Dates', description: 'Set deadlines on todos' },
  { key: 'reminders', label: 'Reminders', description: 'Get notified before due dates' },
  { key: 'timeTracking', label: 'Time Tracking', description: 'Track time spent on tasks' },
  { key: 'gamification', label: 'Gamification', description: 'Streaks and achievements' },
  { key: 'aiAssistance', label: 'AI Assistance', description: 'Smart task suggestions' },
  { key: 'keyboardShortcuts', label: 'Keyboard Shortcuts', description: 'Quick actions with keys' },
  { key: 'undoRedo', label: 'Undo/Redo', description: 'Mistake recovery' },
  { key: 'dataExport', label: 'Data Export/Import', description: 'Backup and restore data' },
  { key: 'pwaSupport', label: 'PWA Support', description: 'Install as app, work offline' },
];

interface FeatureToggleProps {
  feature: keyof typeof import('../../types/settings').defaultFeatureFlags;
  label: string;
  description: string;
}

function FeatureToggle({ feature, label, description }: FeatureToggleProps) {
  const { updateFeature, isFeatureEnabled } = useSettings();
  const enabled = isFeatureEnabled(feature);

  return (
    <div className="flex items-center justify-between py-3">
      <div className="space-y-1">
        <Label className="text-base">{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={enabled} onCheckedChange={(checked) => updateFeature(feature, checked)} />
    </div>
  );
}

export function SettingsPanel() {
  const { theme, updateSettings, pomodoro, updatePomodoroSettings, isFeatureEnabled } = useSettings();
  const hasPremium = isFeatureEnabled('projects') || isFeatureEnabled('priorities') || isFeatureEnabled('tags');

  return (
    <div className="container max-w-2xl mx-auto py-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <Tabs defaultValue="features" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feature Toggles</CardTitle>
              <CardDescription>
                Enable or disable features. Disabled features keep your data but hide the UI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {featureList.map((feature) => (
                  <FeatureToggle
                    key={feature.key}
                    feature={feature.key}
                    label={feature.label}
                    description={feature.description}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button variant="outline">Export Data</Button>
                <Button variant="outline">Import Data</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pomodoro" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Timer Settings</CardTitle>
              <CardDescription>Customize your Pomodoro intervals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Work Duration: {pomodoro.workDuration} min</Label>
                <Slider
                  value={[pomodoro.workDuration]}
                  onValueChange={([value]) => updatePomodoroSettings({ workDuration: value })}
                  min={1}
                  max={60}
                  step={1}
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Short Break: {pomodoro.shortBreakDuration} min</Label>
                <Slider
                  value={[pomodoro.shortBreakDuration]}
                  onValueChange={([value]) => updatePomodoroSettings({ shortBreakDuration: value })}
                  min={1}
                  max={30}
                  step={1}
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Long Break: {pomodoro.longBreakDuration} min</Label>
                <Slider
                  value={[pomodoro.longBreakDuration]}
                  onValueChange={([value]) => updatePomodoroSettings({ longBreakDuration: value })}
                  min={1}
                  max={60}
                  step={1}
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Long Break After: {pomodoro.longBreakInterval} sessions</Label>
                <Slider
                  value={[pomodoro.longBreakInterval]}
                  onValueChange={([value]) => updatePomodoroSettings({ longBreakInterval: value })}
                  min={2}
                  max={10}
                  step={1}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Auto-start Break</Label>
                  <p className="text-sm text-muted-foreground">Automatically start break after work</p>
                </div>
                <Switch
                  checked={pomodoro.autoStartBreak}
                  onCheckedChange={(checked) => updatePomodoroSettings({ autoStartBreak: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Sound</Label>
                  <p className="text-sm text-muted-foreground">Play sound on completion</p>
                </div>
                <Switch
                  checked={pomodoro.soundEnabled}
                  onCheckedChange={(checked) => updatePomodoroSettings({ soundEnabled: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Choose your preferred appearance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  onClick={() => updateSettings({ theme: 'light' })}
                >
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  onClick={() => updateSettings({ theme: 'dark' })}
                >
                  Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'default' : 'outline'}
                  onClick={() => updateSettings({ theme: 'system' })}
                >
                  System
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}