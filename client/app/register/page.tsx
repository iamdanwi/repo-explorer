'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || 'Registration failed');
      }

      toast.success('Account created! Please sign in.');
      router.push('/login');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fdfcff] p-4">
      <div className="w-full max-w-md bg-white rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#e2e2e6]">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-sm mx-auto mb-4">
            RE
          </div>
          <h1 className="text-2xl font-medium text-[#1b1b1f]">Create account</h1>
          <p className="text-[#44474f] mt-2">Join Repo Explorer today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-14 px-6 text-[#1b1b1f] rounded-[24px] border-none bg-[#f2f2f2] focus-visible:ring-0 focus-visible:bg-blue-50/50 text-lg placeholder:text-[#8e918f] transition-all"
            />
          </div>
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-14 px-6 text-[#1b1b1f] rounded-[24px] border-none bg-[#f2f2f2] focus-visible:ring-0 focus-visible:bg-blue-50/50 text-lg placeholder:text-[#8e918f] transition-all"
            />
          </div>
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-14 px-6 text-[#1b1b1f] rounded-[24px] border-none bg-[#f2f2f2] focus-visible:ring-0 focus-visible:bg-blue-50/50 text-lg placeholder:text-[#8e918f] transition-all"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-[24px] bg-blue-600 hover:bg-blue-700 text-white text-lg font-medium shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Create account'}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-[#44474f]">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 font-medium hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
