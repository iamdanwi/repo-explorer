'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, KeyRound, User, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8000/api/users/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: fullName,
          github_token: githubToken || undefined, // Only send if not empty
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to update profile');
      }

      await refreshUser();
      setGithubToken(''); // Clear input after save
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-[#1b1b1f] dark:text-white mb-8">Profile Settings</h1>

      <div className="bg-white dark:bg-[#1e1e1e] rounded-[32px] p-8 md:p-12 shadow-sm border border-gray-100 dark:border-[#333]">
        <form onSubmit={handleUpdateProfile} className="space-y-8">
          
          {/* Personal Info */}
          <div className="space-y-4">
            <h2 className="text-xl font-medium flex items-center gap-2">
              <User size={20} />
              Personal Information
            </h2>
            <div className="grid gap-4 max-w-lg">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <Input value={user?.email || ''} disabled className="bg-gray-50 dark:bg-[#2d2d2d]" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <Input 
                  value={fullName} 
                  onChange={(e) => setFullName(e.target.value)} 
                  placeholder="Your Name"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-[#333]" />

          {/* GitHub Token */}
          <div className="space-y-4">
            <h2 className="text-xl font-medium flex items-center gap-2">
              <KeyRound size={20} />
              GitHub Configuration
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-2xl">
              Provide your GitHub Personal Access Token to enable private repository access and higher rate limits. 
              The token is encrypted before storage.
            </p>
            
            <div className="max-w-lg space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Personal Access Token
                </label>
                <Input 
                  type="password"
                  value={githubToken} 
                  onChange={(e) => setGithubToken(e.target.value)} 
                  placeholder={user?.has_github_token ? "••••••••••••••••" : "Enter new token"}
                />
                {user?.has_github_token && (
                  <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                     ✓ Token saved securely
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button 
            type="submit" 
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-lg shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : <div className="flex items-center gap-2"><Save size={18} /><span>Save Changes</span></div>}
          </Button>
        </div>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="mt-12 max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-red-600 mb-4">Danger Zone</h2>
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-[24px] p-6 flex items-center justify-between">
            <div>
                <h3 className="font-medium text-red-900 dark:text-red-200">Delete Account</h3>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">Permanently delete your account and all associated data.</p>
            </div>
            <Button 
                variant="destructive" 
                onClick={async () => {
                    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
                        try {
                            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                                }
                            });
                            if (res.ok) {
                                localStorage.removeItem('token');
                                window.location.href = '/';
                            } else {
                                toast.error("Failed to delete account");
                            }
                        } catch (error) {
                            toast.error("Failed to delete account");
                        }
                    }
                }}
            >
                Delete Account
            </Button>
        </div>
      </div>
    </div>
  );
}
