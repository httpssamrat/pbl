import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Settings, Mic, Headphones, Settings2, Camera, Check } from 'lucide-react';
import { toast } from 'sonner';

const statusOptions = [
  { id: 'online', label: 'Online', color: 'bg-green-500', icon: '🟢' },
  { id: 'idle', label: 'Idle', color: 'bg-yellow-500', icon: '🌙' },
  { id: 'dnd', label: 'Do Not Disturb', color: 'bg-red-500', icon: '⛔' },
  { id: 'invisible', label: 'Invisible', color: 'bg-gray-400', icon: '👁️' },
];

export function UserProfile() {
  const { user, updateProfile } = useAuth();
  const [statusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const currentStatus = statusOptions.find(s => s.id === user.status) || statusOptions[0];

  const handleStatusChange = async (statusId: string) => {
    try {
      await updateProfile({ status: statusId });
      toast.success(`Status changed to ${statusOptions.find(s => s.id === statusId)?.label}`);
      setStatusPopoverOpen(false);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleProfileUpdate = async () => {
    setLoading(true);
    try {
      const updates: any = {};
      if (displayName !== user.name) updates.name = displayName;
      if (avatarUrl && avatarUrl !== user.avatar) updates.avatar = avatarUrl;
      
      if (Object.keys(updates).length > 0) {
        await updateProfile(updates);
        toast.success('Profile updated successfully');
        setEditDialogOpen(false);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="relative">
      {/* User Profile Bar */}
      <div className="bg-gray-900/50 px-2 py-2 flex items-center gap-2">
        <Popover open={statusPopoverOpen} onOpenChange={setStatusPopoverOpen}>
          <PopoverTrigger asChild>
            <button className="relative group">
              <Avatar className="w-8 h-8 lg:w-8 lg:h-8 cursor-pointer ring-2 ring-transparent group-hover:ring-gray-600 transition">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-indigo-600 text-white text-xs">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${currentStatus.color} rounded-full border-2 border-gray-900`} />
            </button>
          </PopoverTrigger>
          <PopoverContent 
            side="top" 
            align="start"
            className="w-64 p-2 bg-gray-800 border-gray-700"
          >
            <div className="space-y-1">
              {statusOptions.map((status) => (
                <button
                  key={status.id}
                  onClick={() => handleStatusChange(status.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 lg:py-2 rounded hover:bg-gray-700 text-left transition ${
                    currentStatus.id === status.id ? 'bg-gray-700' : ''
                  }`}
                >
                  <div className={`w-3 h-3 ${status.color} rounded-full flex-shrink-0`} />
                  <span className="text-sm font-medium text-gray-100">{status.label}</span>
                  {currentStatus.id === status.id && (
                    <Check className="w-4 h-4 ml-auto text-gray-100" />
                  )}
                </button>
              ))}
            </div>
            <div className="border-t border-gray-700 mt-2 pt-2">
              <p className="text-xs text-gray-400 px-3 py-1">
                {currentStatus.id === 'dnd' && 'You will not receive desktop notifications'}
                {currentStatus.id === 'invisible' && 'You will appear offline'}
              </p>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user.name}</p>
          <p className="text-xs text-gray-400 truncate">{currentStatus.label}</p>
        </div>

        <div className="flex items-center gap-0.5 lg:gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-8 h-8 p-0 hover:bg-gray-700 text-gray-400 hover:text-white"
          >
            <Mic className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-8 h-8 p-0 hover:bg-gray-700 text-gray-400 hover:text-white"
          >
            <Headphones className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </Button>
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogTrigger asChild>
              <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-700 text-gray-400 hover:text-white transition">
                <Settings2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              </button>
            </DialogTrigger>
            <DialogContent className="w-[90vw] max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <Avatar className="w-20 h-20 lg:w-24 lg:h-24">
                      <AvatarImage src={avatarUrl || user.avatar} />
                      <AvatarFallback className="bg-indigo-600 text-white text-xl lg:text-2xl">
                        {getInitials(displayName || user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <button className="absolute bottom-0 right-0 bg-indigo-600 rounded-full p-2 hover:bg-indigo-700 transition">
                      <Camera className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-white" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="avatar" className="text-sm">Avatar URL</Label>
                  <Input
                    id="avatar"
                    placeholder="https://example.com/avatar.jpg"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="h-10 text-base"
                  />
                  <p className="text-xs text-gray-500">
                    Enter a URL to your profile picture
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm">Display Name</Label>
                  <Input
                    id="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="h-10 text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Email</Label>
                  <Input value={user.email} disabled className="bg-gray-100 h-10 text-base" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Role</Label>
                  <Input value={user.role} disabled className="bg-gray-100 h-10 text-base capitalize" />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  disabled={loading}
                  className="h-10 w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button onClick={handleProfileUpdate} disabled={loading} className="h-10 w-full sm:w-auto">
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}