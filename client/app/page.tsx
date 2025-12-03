'use client';

import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Search, Sparkles, FileText, Zap, ArrowRight, KeyRound, Sun } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-[#fdfcff] text-[#1b1b1f] font-sans selection:bg-blue-100">
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-50 bg-[#fdfcff]/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm overflow-hidden">
                <Image src="/logo.jpg" alt="Repo Explorer" width={40} height={40} className="object-cover" />
            </div>
            <span className="font-semibold text-xl tracking-tight text-[#1b1b1f]">Repo Explorer</span>
        </div>
        <div className="flex items-center gap-4">
          {isLoading ? (
            <div className="w-20 h-9 bg-gray-100 animate-pulse rounded-full" />
          ) : isAuthenticated ? (
             <Link href="/dashboard">
                <Button variant="ghost" className="font-medium text-[#1b1b1f] hover:bg-gray-100 rounded-full px-6">
                  Dashboard
                </Button>
             </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" className="font-medium text-[#1b1b1f] hover:bg-gray-100 rounded-full px-6">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 font-medium shadow-lg shadow-blue-200 transition-all hover:shadow-blue-300">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8 border border-blue-100 shadow-sm">
            <Sparkles size={16} />
            <span>Powered by Ollama & GPT-OSS</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-[#1b1b1f] to-[#555] pb-2">
            Unlock your codebase with <br/>
            <span className="text-blue-600">AI intelligence</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            Chat with your repositories, generate documentation instantly, and understand complex logic with our advanced local AI engine.
          </p>

          {/* Call to Action */}
          <div className="flex flex-col items-center justify-center gap-4">
             <Link href={isAuthenticated ? "/dashboard" : "/register"}>
                <Button size="lg" className="h-14 px-8 rounded-full text-lg bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 hover:shadow-blue-300 transition-all">
                  Start Exploring Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
             </Link>
             <p className="text-sm text-gray-500 mt-4">No credit card required • Open Source</p>
          </div>

        </div>
        
        {/* Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-100/50 rounded-full blur-3xl -z-10 opacity-60" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-100/40 rounded-full blur-3xl -z-10 opacity-50" />
      </main>

      {/* Features Grid (Bento Box Style) */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1: Chat */}
            <div className="col-span-1 md:col-span-2 bg-[#f8f9fa] rounded-3xl p-8 border border-gray-100 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#1b1b1f]">Context-Aware Chat</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Ask questions about your code as if you're talking to a senior engineer. Our AI understands the full context of your repository.
              </p>
            </div>

            {/* Feature 2: Docs */}
            <div className="bg-[#f8f9fa] rounded-3xl p-8 border border-gray-100 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 transition-transform">
                <FileText size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#1b1b1f]">Instant Docs</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Generate comprehensive READMEs and documentation with a single click.
              </p>
            </div>

            {/* Feature 3: Search */}
            <div className="bg-[#f8f9fa] rounded-3xl p-8 border border-gray-100 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                <Search size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#1b1b1f]">Deep Search</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Find exactly what you're looking for with semantic code search capabilities.
              </p>
            </div>

            {/* Feature 4: Ingestion */}
            <div className="col-span-1 md:col-span-2 bg-[#f8f9fa] rounded-3xl p-8 border border-gray-100 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                <Zap size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[#1b1b1f]">Lightning Fast Ingestion</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Process large repositories in seconds. We optimize for speed without compromising on depth of understanding.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Tech Specs */}
      <section className="py-20 px-6 border-t border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-12 text-[#1b1b1f]">Built for Modern Engineering</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-700">
                        <Zap />
                    </div>
                    <span className="font-medium text-gray-900">Local Intelligence</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-700">
                        <Sparkles />
                    </div>
                    <span className="font-medium text-gray-900">Visual Thinking</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-700">
                        <Sun />
                    </div>
                    <span className="font-medium text-gray-900">Adaptive Theming</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-700">
                        <KeyRound />
                    </div>
                    <span className="font-medium text-gray-900">Secure by Design</span>
                </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-[#f8f9fa] border-t border-gray-200">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 opacity-80">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">RE</div>
                <span className="font-semibold text-gray-900">Repo Explorer</span>
            </div>
            <div className="flex gap-8 text-sm text-gray-600">
                <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
                <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
                <a href="#" className="hover:text-blue-600 transition-colors">GitHub</a>
            </div>
            <p className="text-sm text-gray-500">© 2024 Repo Explorer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function MessageSquare(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
}
