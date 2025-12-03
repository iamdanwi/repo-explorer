'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  MessageSquare, 
  Github, 
  ArrowLeft, 
  Menu,
  Plus,
  FileText,
  User,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { useAuth } from '@/context/auth-context';

export default function DashboardSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [repoInput, setRepoInput] = useState('');

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleRepoSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (repoInput.trim()) {
      localStorage.setItem('currentRepo', repoInput.trim());
      // Clear chat history
      sessionStorage.removeItem('chat_messages');
      // Dispatch new-chat event to trigger dashboard update
      window.dispatchEvent(new Event('new-chat'));
      setRepoInput('');
      setIsSidebarOpen(false);
      if (pathname !== '/dashboard') {
        router.push('/dashboard');
      }
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-[#1e1e1e] border-r border-gray-200 dark:border-[#333]">
      <div className="p-4 flex-shrink-0">
        <div className="flex items-center justify-between px-2 py-3 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Github size={20} />
            </div>
            <span className="font-semibold text-gray-700 dark:text-gray-200">Repo Explorer</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
          >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>

        <Button 
          onClick={() => { 
              if (pathname === '/dashboard') {
                  window.dispatchEvent(new Event('new-chat'));
                  setIsSidebarOpen(false);
              } else {
                  router.push('/dashboard');
                  sessionStorage.removeItem('chat_messages');
                  setIsSidebarOpen(false);
              }
          }}
          className="w-full justify-start gap-2 rounded-full bg-white dark:bg-[#2d2d2d] border border-gray-200 dark:border-[#404040] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#363636] hover:text-gray-900 dark:hover:text-white shadow-sm mb-6 h-10"
          variant="ghost"
        >
          <Plus size={16} />
          <span>New Chat</span>
        </Button>

        <div className="space-y-1 mb-6">
          <Button 
            variant="ghost" 
            className={cn("w-full justify-start gap-3 h-10 rounded-lg", pathname === '/dashboard' ? "bg-blue-100/50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2d2d2d]")}
            onClick={() => { router.push('/dashboard'); setIsSidebarOpen(false); }}
          >
            <MessageSquare size={18} />
            Chat
          </Button>
          <Button 
            variant="ghost" 
            className={cn("w-full justify-start gap-3 h-10 rounded-lg", pathname === '/dashboard/profile' ? "bg-blue-100/50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2d2d2d]")}
            onClick={() => { router.push('/dashboard/profile'); setIsSidebarOpen(false); }}
          >
            <User size={18} />
            Profile
          </Button>
        </div>

        <div className="px-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-2">Switch Repository</p>
            <form onSubmit={handleRepoSwitch} className="space-y-2">
                <Input 
                    placeholder="owner/repo" 
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    className="h-9 text-sm bg-white dark:bg-[#2d2d2d]"
                />
                <Button type="submit" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white h-8 text-xs">
                    Switch
                </Button>
            </form>
        </div>
      </div>

      <div className="mt-auto p-4 border-t border-gray-200 dark:border-[#333] flex-shrink-0 bg-gray-50 dark:bg-[#1e1e1e] space-y-2">
        <Button variant="ghost" size="sm" onClick={logout} className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2">
          <LogOut size={16} />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white dark:bg-[#1e1e1e] border-b border-gray-200 dark:border-[#333] flex items-center px-4 z-20">
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2 text-gray-700 dark:text-gray-200">
              <Menu size={20} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[280px] border-r border-gray-200 dark:border-[#333]">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <span className="font-semibold text-gray-700 dark:text-gray-200 ml-2">Repo Explorer</span>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[260px] bg-gray-50 dark:bg-[#1e1e1e] border-r border-gray-200 dark:border-[#333] flex-col flex-shrink-0 fixed left-0 top-0 bottom-0 z-10">
        <ScrollArea className="flex-1">
          <SidebarContent />
        </ScrollArea>
      </aside>
    </>
  );
}
