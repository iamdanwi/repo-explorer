'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatWithRepo, generateReadme, ingestRepo, checkIngestStatus } from '@/lib/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { toast } from 'sonner';
import { 
  Sparkles, 
  Send, 
  FileText, 
  Code,
  Bug,
  BookOpen,
  Loader2,
  ChevronDown,
  KeyRound,
  Search,
  ArrowRight,
  Github
} from 'lucide-react';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { useAuth } from '@/context/auth-context';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: { content: string; metadata: { source: string } }[];
}

export default function Dashboard() {
  const [repoUrl, setRepoUrl] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);
  const [readmeContent, setReadmeContent] = useState('');
  const [loadingReadme, setLoadingReadme] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'readme'>('chat');
  const [expandedThinking, setExpandedThinking] = useState<number | null>(null);
  
  // Ingestion State
  const [isCheckingRepo, setIsCheckingRepo] = useState(true);
  const [ingestUrl, setIngestUrl] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [ingesting, setIngesting] = useState(false);
  const [ingestStatus, setIngestStatus] = useState('');
  const [ingestionStep, setIngestionStep] = useState<'url' | 'token'>('url');

  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  
  const router = useRouter();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedRepo = localStorage.getItem('currentRepo');
    if (storedRepo) {
      setRepoUrl(storedRepo);
    } else {
      // Initial welcome message for conversational onboarding
      setMessages([{
        role: 'assistant',
        content: "Welcome to Repo Explorer! 🚀\n\nTo get started, please paste a GitHub repository URL (e.g., `https://github.com/owner/repo`)."
      }]);
    }
    
    // Load messages from session storage
    const storedMessages = sessionStorage.getItem('chat_messages');
    if (storedMessages) {
        try {
            setMessages(JSON.parse(storedMessages));
        } catch (e) {
            console.error("Failed to parse stored messages", e);
        }
    }

    setIsCheckingRepo(false);

    // Listen for new chat event
    const handleNewChat = () => {
        setMessages([]);
        sessionStorage.removeItem('chat_messages');
        if (localStorage.getItem('currentRepo')) {
             // If we have a repo, just clear chat but keep repo context
             // Or maybe we want to keep the welcome message?
             // Let's just clear for now, or maybe add a "Chat cleared" message.
             setMessages([{ role: 'assistant', content: 'How can I help you?' }]);
        } else {
             // If no repo, reset to welcome
             setMessages([{
                role: 'assistant',
                content: "Welcome to Repo Explorer! 🚀\n\nTo get started, please paste a GitHub repository URL (e.g., `https://github.com/owner/repo`)."
              }]);
        }
    };

    window.addEventListener('new-chat', handleNewChat);
    return () => window.removeEventListener('new-chat', handleNewChat);
  }, []);

  // Save messages to session storage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
        sessionStorage.setItem('chat_messages', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loadingChat]);

  const processIngestion = async (url: string, token?: string) => {
    setIngesting(true);
    setIngestStatus('Starting ingestion...');
    
    // Add a temporary system message to show status
    setMessages(prev => [...prev, { role: 'assistant', content: '🔄 Starting repository ingestion...' }]);

    try {
      const { task_id } = await ingestRepo(url, token);
      
      const pollInterval = setInterval(async () => {
        try {
          const status = await checkIngestStatus(task_id);
          if (status.status === 'completed') {
            clearInterval(pollInterval);
            localStorage.setItem('currentRepo', url);
            setRepoUrl(url);
            setIngesting(false);
            setMessages(prev => [...prev, { role: 'assistant', content: '✅ Repository ingested successfully! You can now ask questions about the codebase.' }]);
            toast.success("Repository ingested successfully!");
          } else if (status.status === 'failed') {
            clearInterval(pollInterval);
            setIngesting(false);
            setMessages(prev => [...prev, { role: 'assistant', content: `❌ Ingestion failed: ${status.message}` }]);
            toast.error(`Ingestion failed: ${status.message}`);
          } else {
            setIngestStatus('Analyzing repository...');
          }
        } catch (error) {
          clearInterval(pollInterval);
          setIngesting(false);
          toast.error('Failed to check ingestion status');
        }
      }, 2000);
      
    } catch (error: any) {
      console.error(error);
      setIngesting(false);
      
      // Check if it might be an auth issue
      if (error.message?.includes('404') || error.message?.includes('403') || error.message?.includes('private')) {
         setMessages(prev => [...prev, { 
           role: 'assistant', 
           content: "I couldn't access that repository. It might be private or require authentication.\n\nPlease provide a **GitHub Personal Access Token** to continue." 
         }]);
         setIngestionStep('token');
      } else {
         setMessages(prev => [...prev, { role: 'assistant', content: `❌ Error: ${error.message || 'Failed to ingest repository.'}` }]);
         toast.error(error.message || 'Failed to ingest repository.');
      }
    }
  };

  const handleSendMessage = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Handle Ingestion Flow
    if (!repoUrl) {
        if (ingestionStep === 'url') {
            // Basic URL validation
            if (!text.includes('github.com')) {
                setMessages(prev => [...prev, { role: 'assistant', content: "That doesn't look like a valid GitHub URL. Please try again (e.g., `https://github.com/owner/repo`)." }]);
                return;
            }
            setIngestUrl(text);
            await processIngestion(text, user?.has_github_token ? undefined : undefined); // Use stored token if available logic could be added here
        } else if (ingestionStep === 'token') {
            setGithubToken(text);
            await processIngestion(ingestUrl, text);
        }
        return;
    }

    // Normal Chat Flow
    setLoadingChat(true);

    try {
      const response = await chatWithRepo(text, messages);
      const assistantMessage: Message = { 
        role: 'assistant', 
        content: response.response,
        sources: response.sources 
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to get response from AI");
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error answering your question.' }]);
    } finally {
      setLoadingChat(false);
    }
  };


  const handleGenerateReadme = async () => {
    if (!repoUrl) return;
    setLoadingReadme(true);
    try {
      const response = await generateReadme(repoUrl);
      setReadmeContent(response.readme);
      toast.success("README generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate README");
    } finally {
      setLoadingReadme(false);
    }
  };

  const suggestions = [
    { icon: <Code size={18} />, text: "Explain the project architecture" },
    { icon: <BookOpen size={18} />, text: "How do I install this locally?" },
    { icon: <Bug size={18} />, text: "Find potential bugs in the code" },
  ];


  if (isCheckingRepo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcff] dark:bg-[#1e1e1e]">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#1e1e1e] relative">
      {activeTab === 'chat' ? (
        <>
          <div className="flex-1 overflow-hidden relative flex flex-col">
              {/* Chat Messages */}
              <ScrollArea className="flex-1 h-full" ref={scrollAreaRef}>
                <div className="max-w-3xl mx-auto py-6 px-4 space-y-6 pb-32">
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                          <Sparkles size={14} className="text-white" />
                        </div>
                      )}
                      
                      <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mb-4 w-full max-w-2xl">
                            <button 
                              onClick={() => setExpandedThinking(expandedThinking === idx ? null : idx)}
                              className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors select-none group"
                            >
                              <Sparkles size={15} className="text-blue-600 dark:text-blue-400" />
                              <span>Show thinking</span>
                              <ChevronDown 
                                size={16} 
                                className={`text-gray-400 dark:text-gray-500 transition-transform duration-200 group-hover:text-gray-600 dark:group-hover:text-gray-300 ${expandedThinking === idx ? 'rotate-180' : ''}`} 
                              />
                            </button>
                            
                            {expandedThinking === idx && (
                              <div className="mt-3 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200 pl-1">
                                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  Analyzed {msg.sources.length} source files to generate this answer:
                                </div>
                                {msg.sources.map((source, i) => (
                                  <div key={i} className="rounded-xl border border-gray-200 dark:border-[#333] bg-[#1e1e1e] overflow-hidden shadow-sm">
                                    <div className="px-4 py-2 bg-[#2d2d2d] border-b border-[#404040] text-xs font-mono text-gray-300 flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <Code size={12} className="text-blue-400" />
                                        <span>{source.metadata.source.split('/').pop()}</span>
                                      </div>
                                      <span className="text-gray-500 text-[10px]">Source Context</span>
                                    </div>
                                    <div className="overflow-x-auto">
                                      <SyntaxHighlighter
                                        style={vscDarkPlus}
                                        language="python"
                                        customStyle={{ margin: 0, padding: '16px', fontSize: '12px', lineHeight: '1.5', background: 'transparent' }}
                                        wrapLines={true}
                                        showLineNumbers={true}
                                        lineNumberStyle={{ minWidth: '2em', paddingRight: '1em', color: '#6e7681', textAlign: 'right' }}
                                      >
                                        {source.content}
                                      </SyntaxHighlighter>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        <div className={`w-full text-[15px] leading-relaxed ${
                          msg.role === 'user' 
                            ? 'bg-[#f0f4f9] dark:bg-[#2d2d2d] px-5 py-3.5 rounded-3xl rounded-tr-sm text-gray-900 dark:text-gray-100 max-w-[85%] ml-auto' 
                            : 'text-gray-800 dark:text-gray-200 pr-4'
                        }`}>
                          <div className={msg.role === 'user' ? '' : 'prose dark:prose-invert prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent max-w-none'}>
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                p({children}) {
                                  return <p className="mb-4 last:mb-0 text-gray-800 dark:text-gray-300">{children}</p>
                                },
                                ul({children}) {
                                  return <ul className="list-disc pl-5 mb-4 space-y-1 text-gray-800 dark:text-gray-300">{children}</ul>
                                },
                                ol({children}) {
                                  return <ol className="list-decimal pl-5 mb-4 space-y-1 text-gray-800 dark:text-gray-300">{children}</ol>
                                },
                                li({children}) {
                                  return <li className="pl-1">{children}</li>
                                },
                                h1({children}) {
                                  return <h1 className="text-2xl font-medium mb-4 mt-6 text-gray-900 dark:text-white">{children}</h1>
                                },
                                h2({children}) {
                                  return <h2 className="text-xl font-medium mb-3 mt-6 text-gray-900 dark:text-white">{children}</h2>
                                },
                                h3({children}) {
                                  return <h3 className="text-lg font-medium mb-2 mt-4 text-gray-900 dark:text-white">{children}</h3>
                                },
                                strong({children}) {
                                  return <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>
                                },
                                table({children}) {
                                  return <div className="my-4 overflow-x-auto"><table className="min-w-full text-left border-collapse">{children}</table></div>
                                },
                                thead({children}) {
                                  return <thead className="border-b border-gray-200 dark:border-[#333]">{children}</thead>
                                },
                                tbody({children}) {
                                  return <tbody className="divide-y divide-gray-100 dark:divide-[#333]">{children}</tbody>
                                },
                                tr({children}) {
                                  return <tr>{children}</tr>
                                },
                                th({children}) {
                                  return <th className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100 text-sm bg-gray-50/50 dark:bg-[#2d2d2d] first:pl-0 last:pr-0">{children}</th>
                                },
                                td({children}) {
                                  return <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300 align-top first:pl-0 last:pr-0">{children}</td>
                                },
                                code({node, inline, className, children, ...props}: any) {
                                  const match = /language-(\w+)/.exec(className || '')
                                  return !inline && match ? (
                                    <div className="overflow-hidden rounded-lg my-4 border border-gray-200 dark:border-[#333] shadow-sm bg-[#fbfbfb] dark:bg-[#1e1e1e]">
                                      <div className="bg-gray-50 dark:bg-[#2d2d2d] px-3 py-1.5 border-b border-gray-200 dark:border-[#333] text-xs font-mono text-gray-500 dark:text-gray-400 flex justify-between items-center">
                                        <span>{match[1]}</span>
                                        <button 
                                          onClick={() => navigator.clipboard.writeText(String(children))}
                                          className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                                        >
                                          Copy
                                        </button>
                                      </div>
                                      <SyntaxHighlighter
                                        style={theme === 'dark' ? vscDarkPlus : vs}
                                        language={match[1]}
                                        PreTag="div"
                                        customStyle={{ margin: 0, borderRadius: 0, padding: '1rem', background: 'transparent' }}
                                        {...props}
                                      >
                                        {String(children).replace(/\n$/, '')}
                                      </SyntaxHighlighter>
                                    </div>
                                  ) : (
                                    <code className={cn("bg-[#f0f4f9] dark:bg-[#2d2d2d] px-1.5 py-0.5 rounded text-[13px] font-mono text-gray-800 dark:text-gray-200", className)} {...props}>
                                      {children}
                                    </code>
                                  )
                                }
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {loadingChat && (
                    <div className="flex gap-4 justify-start">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                        <Sparkles size={14} className="text-white" />
                      </div>
                      <div className="px-5 py-4 rounded-2xl bg-white dark:bg-[#1e1e1e] border border-gray-100 dark:border-[#333] rounded-tl-sm shadow-sm flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-75" />
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-150" />
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              </ScrollArea>
          </div>

          {/* Input Area */}
          <div className="flex-none pb-6 pt-2 px-4 bg-gradient-to-t from-white via-white/80 to-transparent dark:from-[#1e1e1e] dark:via-[#1e1e1e]/80 backdrop-blur-sm z-10">
            <div className="max-w-3xl mx-auto">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                className="relative flex items-center gap-2 bg-gray-50 dark:bg-[#2d2d2d] p-2 rounded-full border border-gray-200 dark:border-[#333] focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 focus-within:border-blue-400 dark:focus-within:border-blue-600 transition-all shadow-sm"
              >
                <Input 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  placeholder={!repoUrl ? (ingestionStep === 'token' ? "Paste your GitHub token..." : "Paste GitHub repository URL...") : "Ask a question about the codebase..."} 
                  type={!repoUrl && ingestionStep === 'token' ? "password" : "text"}
                  className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base px-4 h-10 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100 shadow-none"
                  aria-label="Chat input"
                />
                <Button 
                  type="submit" 
                  disabled={!input.trim() || loadingChat || ingesting} 
                  size="icon"
                  className="rounded-full w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingChat || ingesting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className={input.trim() ? "ml-0.5" : ""} />}
                </Button>
              </form>
              <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-2">
                {!repoUrl ? "Paste a URL to start exploring" : "AI can make mistakes. Check important info."}
              </p>
            </div>
          </div>
        </>
      ) : (
        /* README Tab */
        <div className="flex-1 flex flex-col h-full overflow-hidden p-6">
          <div className="flex-1 bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-[#333] rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-0 max-w-4xl mx-auto w-full">
            <div className="p-4  flex justify-between items-center bg-gray-50/50 dark:bg-[#2d2d2d] flex-shrink-0">
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                <FileText size={18} />
                <h3 className="font-medium">README.md Preview</h3>
              </div>
              <div className="flex gap-2">
                {readmeContent && (
                  <Button onClick={() => { navigator.clipboard.writeText(readmeContent); toast.success("Copied to clipboard"); }} variant="outline" size="sm" className="bg-white dark:bg-[#1e1e1e] dark:border-[#333] dark:text-gray-200">
                    Copy Markdown
                  </Button>
                )}
                <Button onClick={handleGenerateReadme} disabled={loadingReadme} size="sm" className={readmeContent ? "variant-outline" : ""}>
                  {loadingReadme ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                  {loadingReadme ? 'Generating...' : (readmeContent ? 'Regenerate' : 'Generate README')}
                </Button>
              </div>
            </div>
            <ScrollArea className="flex-1 px-8 py-21 bg-white dark:bg-[#1e1e1e] h-full">
              {readmeContent ? (
                <div className="prose prose-slate dark:prose-invert max-w-5xl mx-auto">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{readmeContent}</ReactMarkdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 space-y-4 min-h-[400px]">
                  <div className="w-16 h-16 bg-gray-50 dark:bg-[#2d2d2d] rounded-2xl flex items-center justify-center">
                    <FileText size={32} className="text-gray-300 dark:text-gray-500" />
                  </div>
                  <p>Click "Generate README" to analyze the codebase and create documentation.</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}
