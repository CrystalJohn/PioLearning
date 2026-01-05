import { motion } from 'framer-motion';
import { User, Bell, Globe, Moon, Trash2, LogOut } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUser } from '@/contexts/UserContext';
import { useTheme } from '@/contexts/ThemeContext';
import { languageConfig, levelConfig } from '@/lib/data';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function SettingsPage() {
  const { user, updateProfile, logout } = useUser();
  const { theme, toggleTheme } = useTheme();

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto px-4 lg:px-8 space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-base lg:text-lg mt-1">Manage your account and preferences</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                Profile
              </CardTitle>
              <CardDescription className="text-base">Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-base">Name</Label>
                <Input
                  id="name"
                  defaultValue={user?.name}
                  placeholder="Your name"
                  className="h-12 text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-base">Email</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue={user?.email}
                  placeholder="you@example.com"
                  className="h-12 text-base"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Learning Preferences */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-secondary" />
                </div>
                Learning Preferences
              </CardTitle>
              <CardDescription className="text-base">Customize your learning experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="text-base">Target Language</Label>
                <Select defaultValue={user?.targetLanguage || 'japanese'}>
                  <SelectTrigger className="h-12 text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(languageConfig).map(([key, lang]) => (
                      <SelectItem key={key} value={key}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-base">Current Level</Label>
                <Select defaultValue={user?.level || 'A2'}>
                  <SelectTrigger className="h-12 text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(levelConfig).map(([key, level]) => (
                      <SelectItem key={key} value={key}>
                        {key} - {level.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Appearance */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                  <Moon className="w-5 h-5 text-foreground" />
                </div>
                Appearance
              </CardTitle>
              <CardDescription className="text-base">Customize how Lingua looks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div>
                  <Label htmlFor="dark-mode" className="text-base font-medium">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Toggle between light and dark themes
                  </p>
                </div>
                <Switch
                  id="dark-mode"
                  checked={theme === 'dark'}
                  onCheckedChange={toggleTheme}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-warning" />
                </div>
                Notifications
              </CardTitle>
              <CardDescription className="text-base">Configure notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div>
                  <Label htmlFor="daily-reminder" className="text-base font-medium">Daily Reminder</Label>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Get reminded to practice daily
                  </p>
                </div>
                <Switch id="daily-reminder" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div>
                  <Label htmlFor="streak-alerts" className="text-base font-medium">Streak Alerts</Label>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Be notified when your streak is at risk
                  </p>
                </div>
                <Switch id="streak-alerts" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div>
                  <Label htmlFor="new-lessons" className="text-base font-medium">New Lessons</Label>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Get notified about new lesson content
                  </p>
                </div>
                <Switch id="new-lessons" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Actions */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4">
        <Button onClick={handleSave} size="lg" className="h-14 text-base font-semibold">
          Save Changes
        </Button>

        <div className="grid md:grid-cols-2 gap-4">
          <Button variant="outline" className="h-12 gap-3 text-base" onClick={logout}>
            <LogOut className="w-5 h-5" />
            Log Out
          </Button>
          <Button variant="destructive" className="h-12 gap-3 text-base">
            <Trash2 className="w-5 h-5" />
            Delete Account
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
