import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  BookOpen,
  FileText,
  HelpCircle,
  Phone,
  ShieldAlert,
  Sparkles,
  ExternalLink,
  Clock,
  ArrowRight,
  ChevronRight,
  X,
  CheckCircle,
  AlertTriangle,
  Info,
  Layers,
  ArrowUpRight,
  Mic,
  MicOff,
  GitBranch,
  Terminal,
  Copy,
  Check,
  ChevronsRight,
  ChevronsLeft,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

interface KBArticle {
  id: string;
  category: string;
  title: string;
  lastUpdated: string;
  tags: string[];
  content: string;
}

interface SourceReference {
  id: string;
  title: string;
  category: string;
  score: number;
}

interface ChatMessage {
  id: string;
  type: "user" | "bot";
  text: string;
  summary?: string;
  isExpanded?: boolean;
  timestamp: string;
  sources?: SourceReference[];
  error?: boolean;
  note?: string;
}

// Helper to extract text from React nodes
const extractText = (node: any): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && node.props && node.props.children) return extractText(node.props.children);
  return '';
};

// Custom parser to format markdown (headers, bold, bullet lists, tables, code) in safe React code
function CodeBlock({ match, children, ...props }: any) {
  const [copied, setCopied] = useState(false);
  
  const copyToClipboard = () => {
    const codeString = extractText(children).replace(/\n$/, "");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(codeString)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => fallbackCopy(codeString));
    } else {
      fallbackCopy(codeString);
    }
  };

  const fallbackCopy = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "absolute";
    textArea.style.left = "-999999px";
    document.body.prepend(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Fallback copy failed", error);
    } finally {
      textArea.remove();
    }
  };

  return (
    <div className="relative group my-4 rounded-lg bg-[var(--bg-code)] border border-[var(--border-main)] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-[var(--bg-code-header)] border-b border-[var(--border-main)]">
        <span className="text-xs font-mono font-bold text-[var(--text-muted)] uppercase">
          {match?.[1] || "Snippet"}
        </span>
        <button
          onClick={copyToClipboard}
          className="text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors p-1 rounded-md cursor-pointer"
          title="Копировать"
        >
          {copied ? <Check className="w-4 h-4 text-[var(--text-main)]" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <div className="p-4 overflow-x-auto scrollbar-thin flex">
        <code className="text-[13px] font-mono text-[var(--text-main)] font-normal whitespace-pre block w-full" {...props}>
          {String(children).replace(/\n$/, "").split("\n").map((line, i) => (
            <span key={i} className="flex">
              <span className="select-none text-[var(--text-muted)] mr-3 opacity-70 font-black">{">"}</span>
              <span>{line}</span>
            </span>
          ))}
        </code>
      </div>
    </div>
  );
}

function FormattedAnswer({ text }: { text: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ node, ...props }) => <h1 className="text-[var(--text-main)] font-bold text-lg mb-4 mt-6 border-b border-[var(--border-main)] pb-2" {...props} />,
        h2: ({ node, ...props }) => <h2 className="text-[var(--text-main)] font-bold text-base mb-3 mt-5" {...props} />,
        h3: ({ node, ...props }) => <h3 className="text-[var(--text-main)] font-bold text-[15px] mb-2 mt-4" {...props} />,
        h4: ({ node, ...props }) => <h4 className="text-[var(--text-main)] font-bold text-[14px] mb-2 mt-3" {...props} />,
        p: ({ node, ...props }) => {
          if (props.children && String(props.children).includes("Информация требует подтверждения.")) {
            return (
              <div className="flex justify-end mt-4 mb-2 w-full">
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 shadow-sm">
                  Информация требует подтверждения.
                </span>
              </div>
            );
          }
          return <div className="text-[var(--text-main)] leading-relaxed font-sans text-[13px] mb-2 font-normal" {...props} />;
        },
        ul: ({ node, ...props }) => <ul className="mt-4 space-y-2 text-[var(--text-main)] list-disc pl-5 font-normal text-[13px]" {...props} />,
        ol: ({ node, ...props }) => <ol className="mt-4 space-y-2 text-[var(--text-main)] list-decimal pl-5 font-normal text-[13px]" {...props} />,
        li: ({ node, ...props }) => <li className="pl-1" {...props} />,
        strong: ({ node, ...props }) => <strong className="font-bold text-[var(--text-main)]" {...props} />,
        blockquote: ({ node, ...props }) => (
          <blockquote className="border border-[var(--border-main)] p-4 my-4 rounded-xl text-[var(--text-main)] italic font-sans text-sm font-normal shadow-[0_4px_25px_rgba(255,255,255,0.04)]" {...props} />
        ),
        pre: ({ node, children, ...props }) => (
          <>{children}</>
        ),
        code: ({ node, className, children, ...props }: any) => {
          const match = /language-(\w+)/.exec(className || "");
          const text = String(children);
          const isBlock = match || text.includes("\n");
          
          if (isBlock) {
            return <CodeBlock match={match || {1: "bash"}} className={className} {...props}>{children}</CodeBlock>;
          }
          return (
            <code className="bg-[var(--bg-code-header)] border border-[var(--border-main)] text-[var(--text-main)] px-1.5 py-0.5 rounded-md text-[13px] font-mono font-normal mx-0.5" {...props}>
              {children}
            </code>
          );
        },
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

export default function App() {
  const [kbArticles, setKbArticles] = useState<KBArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<KBArticle | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [currentQuery, setCurrentQuery] = useState("");
  const [question, setQuestion] = useState("");

  const [themeMode, setThemeMode] = useState<"light" | "dark" | "system">("dark");
  const [allowExternal, setAllowExternal] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [totalCost, setTotalCost] = useState(0);
  const [usdRate, setUsdRate] = useState(90);
  
  const [apiKey, setApiKey] = useState("");
  const [llmRequestsCount, setLlmRequestsCount] = useState(() => parseInt(localStorage.getItem("llmRequestsCount") || "0", 10));

  const [isThemeExpanded, setIsThemeExpanded] = useState(false);
  const [isExternalExpanded, setIsExternalExpanded] = useState(false);
  const [isApiKeyInputVisible, setIsApiKeyInputVisible] = useState(false);

  useEffect(() => {
    if (isSettingsOpen) {
      setIsThemeExpanded(false);
      setIsExternalExpanded(false);
    }
  }, [isSettingsOpen]);







  useEffect(() => {
    localStorage.setItem("llmRequestsCount", llmRequestsCount.toString());
    if (llmRequestsCount >= 10 && !apiKey) {
      setAllowExternal(false);
    }
  }, [llmRequestsCount, apiKey]);

  useEffect(() => {
    fetch('https://www.cbr-xml-daily.ru/daily_json.js')
      .then(res => res.json())
      .then(data => {
        if (data && data.Valute && data.Valute.USD) {
          setUsdRate(data.Valute.USD.Value);
        }
      })
      .catch(console.error);
  }, []);
  
  useEffect(() => {
    const root = window.document.documentElement;
    if (themeMode === 'light') {
      root.setAttribute('data-theme', 'light');
    } else if (themeMode === 'dark') {
      root.removeAttribute('data-theme');
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isDark) {
        root.removeAttribute('data-theme');
      } else {
        root.setAttribute('data-theme', 'light');
      }
    }
  }, [themeMode]);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "welcome",
      type: "bot",
      text: "Задавай вопросы про ветки, коммиты, слияния, или ситуации вроде 'как отменить последний коммит'. Если не знаешь с чего начать, выбери одну из подсказок ниже или посмотри обучающие статьи слева.",
      timestamp: new Date().toLocaleTimeString("ru-RU", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sidebarWidth, setSidebarWidth] = useState(360);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      let newWidth = e.clientX;
      if (newWidth < 250) newWidth = 250;
      if (newWidth > 600) newWidth = 600;
      setSidebarWidth(newWidth);
    };
    
    const handleMouseUp = () => {
      setIsDragging(false);
    };
    
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const scrollToBottom = () => {
    const userMessages = document.querySelectorAll(".chat-message-user");
    if (userMessages.length > 0) {
      const lastUserMsg = userMessages[userMessages.length - 1];
      lastUserMsg.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  const startListening = () => {
    // @ts-ignore
    // @ts-expect-error: Web Speech API is not fully typed
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Ваш браузер не поддерживает распознавание речи.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ru-RU";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const fullTranscript = question ? question + " " + transcript : transcript;
      setQuestion(fullTranscript);
      handleAskQuestion(fullTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Suggested prompt quick actions (large comfortable buttons)
  const quickActions = [
    {
      label: "Как закоммитить код?",
      query: "Как добавить файлы в индекс и сделать коммит?",
    },
    {
      label: "Как замержить ветку?",
      query: "Как мне замержить ветку в main и что делать при конфликте?",
    },
    {
      label: "Отменить коммит",
      query: "Как безопасно отменить последний коммит?",
    },
    {
      label: "Отправить на сервер",
      query: "Как отправить свою ветку на удаленный сервер GitHub?",
    },
  ];

  // Fetch full KB index on mount for local browsing
  useEffect(() => {
    fetch("/api/kb")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load KB index");
        return res.json();
      })
      .then((data) => setKbArticles(data))
      .catch((err) => {
        console.error("Error fetching KB:", err);
      });
  }, []);

  const [isExternalLoading, setIsExternalLoading] = useState(false);

  const handleAskQuestion = async (queryText: string, opts?: { externalLLM?: boolean, queryContext?: string, displayLabel?: string, iteration?: number, previousAnswer?: string }) => {
    if (!queryText.trim()) return;



    // Reset local inputs
    setCurrentQuery(queryText);
    setQuestion("");
    const useExternalLLM = opts?.externalLLM !== undefined ? (opts.externalLLM && allowExternal) : allowExternal;
    setIsExternalLoading(useExternalLLM);

    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 10 && opts?.externalLLM) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: "Достигнут лимит в 10 бесплатных запросов. Для возобновления запросов к внешнему ИИ необходимо ввести свой API ключ в настройках.",
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        isTyping: false,
        isExternal: true
      };
      setChatHistory((prev) => [...prev, {
        id: Math.random().toString(36).substring(7),
        type: "user",
        text: opts?.displayLabel || queryText,
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      }, errorMsg]);
      setIsExternalLoading(false);
      return;
    }

    if (opts?.externalLLM && !allowExternal) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: "Для расширенного поиска требуется разрешить обращение к внешней LLM в настройках.",
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        isTyping: false,
      };
      setChatHistory((prev) => [...prev, {
        id: Math.random().toString(36).substring(7),
        type: "user",
        text: opts?.displayLabel || queryText,
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      }, errorMsg]);
      setIsExternalLoading(false);
      return;
    }

    // Create user chat bubble
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      type: "user",
      text: opts?.displayLabel || queryText,
      timestamp: new Date().toLocaleTimeString("ru-RU", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\n\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: opts?.externalLLM,
        allowExternal: allowExternal,
        iteration: opts?.iteration,
        previousAnswer: opts?.previousAnswer,
        apiKey: apiKey
      };

      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ошибка соединения с сервером.");
      }
      
      if (data.cost) {
        setTotalCost(prev => prev + data.cost);
      }
      if (data.demoApiUsed) {
        setLlmRequestsCount(prev => Math.min(prev + 1, 10));
      }

      if ((data.answer && data.answer.includes("ИИ недоступен")) || (data.note && data.note.includes("ИИ недоступен"))) {
        setAllowExternal(false);
      }

      const botMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: data.answer,
        summary: data.summary,
        isExpanded: false,
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        sources: data.sources,
        note: data.note,
      };

      setChatHistory((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error("Ask question error:", err);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: `К сожалению, произошла ошибка: ${err.message || "Не удалось связаться с сервером."}. Пожалуйста, попробуйте отправить вопрос еще раз.`,
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        error: true,
      };
      setChatHistory((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter KB articles based on local sidebar search
  const filteredArticles = kbArticles.filter((article) => {
    const term = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(term) ||
      article.category.toLowerCase().includes(term) ||
      article.content.toLowerCase().includes(term) ||
      article.tags.some((tag) => tag.toLowerCase().includes(term))
    );
  });

  // Group filtered articles by category for perfect categorization
  const groupedArticles = filteredArticles.reduce(
    (acc, article) => {
      if (!acc[article.category]) {
        acc[article.category] = [];
      }
      acc[article.category].push(article);
      return acc;
    },
    {} as Record<string, KBArticle[]>,
  );

  const resetChat = () => {
    if (window.confirm("Очистить историю диалога?")) {
      setChatHistory([
        {
          id: "welcome",
          type: "bot",
          text: "Привет! Я твой Git-ассистент и интерактивный справочник.\n\nЗадавай вопросы про ветки, коммиты, слияния, или ситуации вроде 'как отменить последний коммит'. Если не знаешь с чего начать, выбери одну из подсказок ниже или посмотри обучающие статьи слева.",
          timestamp: new Date().toLocaleTimeString("ru-RU", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  };

  return (
    <div
      className="h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans overflow-hidden"
      id="app-root"
    >
      {/* Brand Header */}
      <header
        className="bg-[var(--bg-card)] border-b border-[var(--border-main)] shadow-[0_4px_30px_rgba(255,255,255,0.03)] px-8 py-4 flex justify-between items-center shrink-0 z-40 relative"
        id="app-header"
      >
        <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center space-x-2">
            <div className="flex items-center justify-center text-[#2962FF]">
              <Terminal className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
            </div>
            <span className="text-base md:text-lg font-black tracking-tighter flex items-center whitespace-nowrap">
              <span className="text-[#2962FF] text-[16px] md:text-[20px] mr-1 md:mr-2">Git</span>
              <span className="text-[var(--text-muted)] text-[14px] md:text-[16px] ml-0.5 md:ml-1">для джунов</span>
            </span>
          </div>
          {/* Mobile toggle */}
          <div className="md:hidden flex items-center space-x-1.5 sm:space-x-2">
            <div className="flex items-center rounded-lg bg-[var(--bg-card)] border border-[var(--border-main)] shadow-sm">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="w-8 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[var(--text-main)] cursor-pointer hover:bg-[var(--bg-card-hover)] transition-colors rounded-l-lg"
                title="Разделы документов"
              >
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 font-black" />
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="w-8 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[var(--text-main)] cursor-pointer hover:bg-[var(--bg-card-hover)] transition-colors rounded-r-lg"
                title="Настройки"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            
            <div className="flex items-center justify-center h-9 sm:h-10 px-2 sm:px-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-main)] shadow-sm text-[var(--text-muted)] cursor-default" title="Общая стоимость внешних запросов к LLM">
              <span className="text-xs sm:text-sm font-mono font-medium whitespace-nowrap">
                {(totalCost * usdRate).toFixed(2)} ₽
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-10 h-10 rounded-full bg-[var(--bg-card-hover)] border-2 border-[var(--border-main)] shadow-sm flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--border-main)] transition-colors cursor-pointer group"
            title="Разделы документов"
          >
            <BookOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="h-10 px-3 rounded-full bg-[var(--bg-card-hover)] border-2 border-[var(--border-main)] shadow-sm flex items-center text-[var(--text-muted)] hover:bg-[var(--border-main)] transition-all duration-300 cursor-pointer group overflow-hidden"
          >
            <Settings className="w-4 h-4 shrink-0 group-hover:rotate-90 transition-transform duration-300" />
            <span className="w-0 overflow-hidden whitespace-nowrap opacity-0 group-hover:w-[76px] group-hover:opacity-100 group-hover:ml-2 font-medium text-sm transition-all duration-300 ease-in-out">
              Настройки
            </span>
          </button>
          <div className="flex items-center justify-center h-10 px-3 rounded-full bg-[var(--bg-card-hover)] border-2 border-[var(--border-main)] shadow-sm text-[var(--text-muted)] cursor-default" title="Общая стоимость внешних запросов к LLM">
            <span className="text-sm font-mono font-medium whitespace-nowrap">
              {(totalCost * usdRate).toFixed(2)} ₽
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main
        className="flex-1 flex overflow-hidden flex-col md:flex-row relative"
        id="main-workspace"
      >
        {/* Left Side: Knowledge Base Index Browser */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-stone-900/50 z-30 md:hidden backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
        </AnimatePresence>
        <motion.aside
          initial={false}
          animate={{ 
            width: isSidebarOpen ? (window.innerWidth >= 768 ? sidebarWidth : "100%") : (window.innerWidth >= 768 ? 72 : 0), 
          }}
          transition={{ duration: isDragging ? 0 : 0.25 }}
          className="bg-[var(--bg-card)] border-r border-[var(--border-main)] shrink-0 overflow-hidden absolute inset-y-0 left-0 md:relative z-40 md:z-10 shadow-2xl md:shadow-none flex"
          id="knowledge-base-panel"
        >
          <div 
            className={`flex-1 p-4 md:p-6 md:pb-10 flex flex-col h-full min-w-[250px] transition-opacity duration-200 ${!isSidebarOpen ? 'opacity-0 invisible' : 'opacity-100'}`} 
          >
            <div className="flex-1 flex flex-col min-h-0 mb-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em]">
                Разделы документов
              </h3>
              <div className="flex items-center space-x-2">
              </div>
            </div>

                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] font-black" />
                  <input
                    type="text"
                    placeholder="Поиск..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-sm border-2 border-[var(--border-main)] rounded-xl focus:outline-none focus:border-[var(--accent)] transition-all font-bold placeholder:text-[var(--text-main)] placeholder:font-bold text-[var(--text-main)] bg-[var(--bg-main)]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)] hover:text-[var(--text-muted)] font-black"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto space-y-5 pr-2 mb-4 scrollbar-thin">
                  {(() => {
                    const categoriesToRender = Object.keys(groupedArticles);

                    if (categoriesToRender.length === 0) {
                      return (
                        <div className="text-center py-8 text-[var(--text-main)] text-sm font-bold">
                          Совпадений нет
                        </div>
                      );
                    }

                    return categoriesToRender.map(
                      (category) => {
                        const articlesList = groupedArticles[category] || [];
                        const hasArticles = articlesList.length > 0;
                        // Determine if all articles in this category are marked as mock
                        const isMockCategory = hasArticles && articlesList.every((a: any) => a.isMock);
                        const hasRealArticles = hasArticles && !isMockCategory;
                        
                        return (
                          <div key={category} className={`space-y-2 ${hasRealArticles ? "opacity-100" : "opacity-70"}`}>
                            <h4 className={`text-[13px] font-black uppercase tracking-widest pl-1 ${hasRealArticles ? "text-[var(--text-main)]" : "text-[var(--text-muted)]"}`}>
                              {category}
                            </h4>
                            <ul className="space-y-2">
                              {articlesList.map((article) => (
                                <li key={article.id}>
                                  <button
                                    onClick={() => {
                                      setQuestion(article.title);
                                      if (window.innerWidth < 768) setIsSidebarOpen(false);
                                      handleAskQuestion(article.title);
                                    }}
                                    className="w-full text-left p-3 rounded-xl border flex items-center space-x-3 transition-colors cursor-pointer bg-[var(--bg-main)] border-[var(--border-main)] hover:bg-[var(--bg-card)]"
                                  >
                                    <FileText
                                      className={`w-4 h-4 shrink-0 text-[var(--text-accent)]`}
                                    />
                                    <div className="flex-1 overflow-hidden">
                                      <span
                                        className={`block truncate font-bold text-xs ${selectedArticle?.id === article.id ? "text-[var(--text-accent)]" : "text-[var(--text-main)]"}`}
                                      >
                                        {article.title}
                                      </span>
                                    </div>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      }
                    );
                  })()}
                </div>
              </div>

              <div className="mt-auto h-16 md:h-20 px-4 py-2 flex flex-col justify-center bg-[var(--bg-card-hover)] rounded-2xl text-[var(--text-main)] shrink-0">
                <p className="text-[10px] font-black text-[var(--text-muted)] tracking-widest uppercase mb-1">
                  Зачем существует Git?
                </p>
                <p className="text-xs leading-snug font-medium italic line-clamp-2 text-[var(--text-main)]">
                  "В случае ошибки можно все откатить. Главное — не паниковать."
                </p>
              </div>
            </div>

          {/* Drag Handle */}
          {isSidebarOpen && (
            <div 
              className="hidden md:block w-1.5 hover:w-2 hover:bg-[var(--accent)]/50 cursor-col-resize absolute right-0 top-0 bottom-0 z-50 transition-all duration-150 active:bg-[var(--accent)]"
              onMouseDown={handleMouseDown}
            />
          )}
        </motion.aside>

        {/* Right / Center: AI Consultation Terminal */}
        <section
          className="flex-1 flex flex-col p-4 md:p-10 relative overflow-hidden h-[calc(100vh-140px)] md:h-auto"
          id="consultation-terminal"
        >
          <div
            className="flex-1 overflow-y-auto space-y-6 px-4 md:px-6 pt-4 pb-2 mb-4 md:mb-6 scrollbar-thin flex flex-col"
            id="chat-messages-container"
          >
            {chatHistory.map((msg, index) => {
              const relatedUserMsg = chatHistory.slice(0, index).reverse().find(m => m.type === "user") || msg;
              let rawContext = relatedUserMsg.text || "";
              let baseContext = rawContext;
              let pluses = "";
              const match = rawContext.match(/^(?:Дополнительная информация|Больше практических примеров) \((.*?)\)(\+*)$/);
              if (match) {
                baseContext = match[1];
                pluses = match[2];
              } else if (baseContext.length > 50) {
                baseContext = baseContext.substring(0, 50) + "...";
              }
              const shouldShowButtons = pluses.length < 3 && !msg.text.includes("Ваш ключ API") && !msg.text.includes("ИИ недоступен") && (!msg.note || !msg.note.includes("ИИ недоступен")) && !msg.text.includes("Демо запросы 3/3 израсходованы") && !msg.text.includes("Достигнут лимит в 10 бесплатных запросов");

              return (
              <div
                key={msg.id}
                className={`flex ${
                  msg.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.type === "user" ? (
                  <div className="chat-message-user bg-transparent border border-[var(--border-main)] p-5 md:p-6 rounded-2xl rounded-tr-none max-w-[95%] md:max-w-[90%] shadow-[0_4px_30px_var(--color-stone-200)] relative mt-3 md:mt-0">
                    <div className="absolute -top-3 -right-3 bg-[var(--bg-card-hover)] text-[var(--text-main)] text-[9px] md:text-[10px] font-black px-2 py-1 rounded tracking-widest uppercase">
                      ВЫ
                    </div>
                    <p className="font-normal text-[13px] leading-relaxed whitespace-pre-line text-[var(--text-main)]">
                      {(() => {
                        const match = msg.text.match(/^(Дополнительная информация|Больше практических примеров) \((.*?)\)(\+*)$/);
                        if (match) {
                          const [_, actionName, topic, pluses] = match;
                          return (
                            <span className="flex items-center gap-2 flex-wrap">
                              <span>{actionName}</span>
                              <span className="text-[var(--text-muted)]">({topic})</span>
                            </span>
                          );
                        }
                        return msg.text;
                      })()}
                    </p>
                    <div className="flex justify-between items-center mt-3 gap-2">
                      <span className="text-[9px] text-[var(--text-muted)] font-bold uppercase">
                        {msg.timestamp}
                      </span>
                      {(() => {
                        const match = msg.text.match(/^(Дополнительная информация|Больше практических примеров) \((.*?)\)(\+*)$/);
                        if (match && match[3].length > 0) {
                          return (
                            <span className="inline-flex items-center justify-center bg-[var(--accent)] text-[var(--text-main)] font-black rounded-full min-w-[24px] h-5 px-2 text-[10px] shadow-[0_2px_10px_rgba(43,59,102,0.8)]">
                              {match[3].length}/3
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`bg-transparent border ${msg.error ? "border-red-900" : "border-[var(--border-main)]"} p-5 md:p-6 rounded-2xl rounded-tl-none max-w-[95%] md:max-w-[90%] shadow-[0_4px_30px_var(--color-emerald-50)] relative mt-3 md:mt-0`}
                  >
                    <div
                      className={`absolute -top-3 -left-3 ${msg.error ? "bg-red-900 text-red-200" : "bg-[var(--accent)] text-[var(--text-main)]"} text-[9px] md:text-[10px] font-black px-2 py-1 rounded tracking-widest uppercase`}
                    >
                      {msg.error ? "SYSTEM ERROR" : "GIT АССИСТЕНТ"}
                    </div>
                    <div className="prose prose-sm prose-stone prose-p:text-[13px] prose-li:text-[13px] max-w-none prose-p:font-normal prose-p:text-[var(--text-main)] prose-strong:font-bold text-[var(--text-main)]">
                      <FormattedAnswer text={msg.text} />
                      {msg.id !== 'welcome' && !msg.error && shouldShowButtons && (
                        <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t border-[var(--border-main)]/50">
                          <button
                            onClick={() => {
                               handleAskQuestion(`Мне нужно больше практических примеров по теме: "${baseContext}"`, { 
                                 displayLabel: `Больше практических примеров (${baseContext})${pluses}+`,
                                 externalLLM: true,
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1,
                                 previousAnswer: msg.text
                               });
                            }}
                            className="bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] px-2 py-2 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wide border border-[var(--border-main)] transition-colors cursor-pointer flex items-center justify-center gap-1 flex-1 whitespace-nowrap"
                          >
                            Практические примеры
                          </button>
                          <button
                            onClick={() => {
                               handleAskQuestion(`Расскажи подробнее, используя внешние знания LLM. Тема: "${baseContext}"`, { 
                                 displayLabel: `Дополнительная информация (${baseContext})${pluses}+`,
                                 externalLLM: true, 
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1,
                                 previousAnswer: msg.text
                               });
                            }}
                            className="bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] px-2 py-2 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wide border border-[var(--border-main)] transition-colors cursor-pointer flex items-center justify-center gap-1 flex-1 whitespace-nowrap"
                          >
                            Дополнительная информация
                            
                          </button>
                        </div>
                      )}
                    </div>

                    {msg.sources && msg.sources.length > 0 && (!msg.summary || msg.isExpanded) && (
                      <div className="mt-5 pt-4 border-t-2 border-[var(--border-main)]">
                        <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] mb-2 block">
                          Источники ({msg.sources.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                const article = kbArticles.find(a => a.id === src.id);
                                if (article) {
                                  setQuestion(article.title);
                                  handleAskQuestion(article.title);
                                }
                              }}
                              className="group bg-[var(--bg-card)] text-[var(--text-muted)] px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-[var(--accent)]/10 hover:text-[var(--text-accent)] transition-colors cursor-pointer text-left"
                            >
                              <span className="text-[10px] font-black bg-[var(--border-light)] text-[var(--text-main)] px-1.5 rounded group-hover:bg-[var(--accent)]/30 group-hover:text-[var(--text-accent)] transition-colors">
                                {src.category}
                              </span>
                              <span className="text-[11px] font-bold">
                                {src.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {msg.note && (!msg.summary || msg.isExpanded) && (
                      <div className="mt-5 pt-4 border-t-2 border-[var(--border-main)]">
                        <p className="text-[13px] italic text-[var(--text-muted)]">
                          {msg.note}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start w-full">
                <div className="bg-transparent border border-[var(--border-main)] p-5 md:p-6 rounded-2xl rounded-tl-none max-w-[95%] md:max-w-[90%] shadow-[0_4px_30px_rgba(255,255,255,0.1)] animate-pulse-shadow relative mt-3 md:mt-0">
                  <div className="absolute -top-3 -left-3 bg-[var(--accent)] text-[var(--text-main)] text-[9px] md:text-[10px] font-black px-2 py-1 rounded tracking-widest uppercase">
                    {isExternalLoading ? "ВНЕШНИЙ ЗАПРОС" : "GIT АССИСТЕНТ"}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex space-x-2">
                      <div
                        className="w-3 h-3 bg-[var(--text-muted)] rounded-full animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="w-3 h-3 bg-[var(--text-muted)] rounded-full animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="w-3 h-3 bg-[var(--text-muted)] rounded-full animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold text-[var(--text-main)] tracking-wide uppercase ml-2 animate-pulse">
                      ПОИСК ИНФОРМАЦИИ...
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="shrink-0 flex flex-col gap-3">
            {/* Quick Suggestions */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  disabled={isLoading}
                  onClick={() => {
                    setQuestion(action.query);
                    handleAskQuestion(action.query);
                  }}
                  className="shrink-0 bg-[var(--bg-card)] border-2 border-[var(--border-main)] hover:border-[var(--text-muted)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] px-4 py-2 rounded-xl transition-all font-bold text-xs cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
                >
                  {action.label}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <form
              className="w-full relative"
              onSubmit={(e) => {
                e.preventDefault();
                handleAskQuestion(question);
              }}
            >
              <div className="w-full relative flex items-center">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={isLoading}
                  placeholder="Спрашивай про Git..."
                  className="chat-input w-full h-12 md:h-14 bg-[var(--bg-card)] border-2 md:border-2 border-[var(--border-main)] rounded-2xl pl-4 md:pl-6 pr-[90px] md:pr-[110px] text-[13px] md:text-sm font-bold placeholder:text-[var(--text-muted)] focus:border-[var(--border-main)]0 transition-colors outline-none shadow-sm text-[var(--text-main)] disabled:opacity-75"
                />
                
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={startListening}
                    className={`w-8 h-8 md:w-10 md:h-10 rounded-xl border-2 flex items-center justify-center transition-all transform active:scale-95 cursor-pointer ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse border-red-500"
                        : "bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-main)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-main)]"
                    }`}
                    title="Голосовой ввод"
                  >
                    {isListening ? (
                      <MicOff className="w-4 h-4 md:w-5 md:h-5" />
                    ) : (
                      <Mic className="w-4 h-4 md:w-5 md:h-5" />
                    )}
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !question.trim()}
                    className="w-8 h-8 md:w-10 md:h-10 bg-[var(--bg-card)] border-2 border-[var(--border-main)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-main)] text-[var(--text-muted)] rounded-xl flex items-center justify-center transition-all transform active:scale-95 cursor-pointer disabled:opacity-100 disabled:hover:bg-[var(--bg-card)] disabled:hover:text-[var(--text-muted)] disabled:active:scale-100 disabled:cursor-default"
                    title="Найти"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 md:h-5 md:w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>


      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
            onClick={() => setIsSettingsOpen(false)}
          >
            <div className="absolute top-[88px] right-4 md:right-8">
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: -20, transformOrigin: 'top right' }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: -20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--bg-card)] border border-[var(--border-main)] w-[calc(100vw-2rem)] md:w-[380px] rounded-2xl p-6 shadow-2xl relative"
              >
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="text-xl font-bold text-[var(--text-main)] mb-6 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Настройки
              </h2>
              
              <div className="space-y-4">
                {/* Theme Accordion */}
                <div className="border border-[var(--border-main)] rounded-xl overflow-hidden">
                  <button 
                    onClick={() => setIsThemeExpanded(!isThemeExpanded)}
                    className="w-full flex items-center justify-between p-4 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[var(--text-main)] uppercase tracking-wider">Тема оформления</h3>
                    <ChevronRight className={`w-5 h-5 text-[var(--text-muted)] transition-transform ${isThemeExpanded ? 'rotate-90' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {isThemeExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-[var(--border-main)]"
                      >
                        <div className="p-4 flex flex-col gap-3">
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input type="radio" name="theme" value="light" checked={themeMode === 'light'} onChange={() => setThemeMode('light')} className="w-4 h-4 accent-blue-500" />
                            <span className="text-[var(--text-main)] font-medium">Светлая</span>
                          </label>
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input type="radio" name="theme" value="dark" checked={themeMode === 'dark'} onChange={() => setThemeMode('dark')} className="w-4 h-4 accent-blue-500" />
                            <span className="text-[var(--text-main)] font-medium">Тёмная</span>
                          </label>
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input type="radio" name="theme" value="system" checked={themeMode === 'system'} onChange={() => setThemeMode('system')} className="w-4 h-4 accent-blue-500" />
                            <span className="text-[var(--text-main)] font-medium">Системная</span>
                          </label>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* External Requests Accordion */}
                <div className="border border-[var(--border-main)] rounded-xl overflow-hidden">
                  <button 
                    onClick={() => setIsExternalExpanded(!isExternalExpanded)}
                    className="w-full flex items-center justify-between p-4 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[var(--text-main)] uppercase tracking-wider">Внешние запросы</h3>
                    <ChevronRight className={`w-5 h-5 text-[var(--text-muted)] transition-transform ${isExternalExpanded ? 'rotate-90' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {isExternalExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-[var(--border-main)] overflow-hidden"
                      >
                        <div className="p-4 flex flex-col gap-4">
                          <p className="text-[12px] text-[var(--text-muted)] leading-tight flex flex-wrap items-center justify-between gap-2">
                            <span>Используемая модель: <span className="font-mono font-medium">gemini-3.5-flash</span></span>
                            {!apiKey && <span>Бесплатных запросов: {Math.min(llmRequestsCount, 10)}/10</span>}
                          </p>
                          <label className="flex items-center justify-between group cursor-pointer">
                            <span className="text-[var(--text-main)] font-medium text-sm leading-tight pr-4">
                              Разрешить обращаться к внешней LLM
                            </span>
                            <div className="relative inline-flex items-center shrink-0">
                              <input 
                                type="checkbox" 
                                checked={allowExternal} 
                                onChange={(e) => {
                                  
                                  setAllowExternal(e.target.checked);
                                }} 
                                disabled={!apiKey && llmRequestsCount >= 10}
                                className="sr-only peer disabled:opacity-50" 
                              />
                              <div className="w-11 h-6 bg-[var(--border-main)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF] peer-disabled:opacity-50"></div>
                            </div>
                          </label>
                          <p className="text-xs text-[var(--text-muted)] mt-[-4px]">
                            Для поиска дополнительной информации и примеров
                          </p>

                          {/* API Key Section */}
                          <div className="pt-3 border-t border-[var(--border-main)] mt-1">
                            <button
                              onClick={() => setIsApiKeyInputVisible(!isApiKeyInputVisible)}
                              className="flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline uppercase tracking-wide cursor-pointer text-left"
                            >
                              {apiKey ? "Изменить ключ API" : "Ввести свой ключ API"}
                              <ChevronRight className={`w-4 h-4 transition-transform ${isApiKeyInputVisible ? 'rotate-90' : ''}`} />
                            </button>
                            
                            <AnimatePresence>
                              {isApiKeyInputVisible && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="flex flex-col gap-2 pt-3">
                                    <input 
                                      type="text"
                                      name={Math.random().toString(36).substring(2)}
                                      autoComplete="off"
                                      data-lpignore="true"
                                      data-1p-ignore="true"
                                      spellCheck="false"
                                      style={{ WebkitTextSecurity: 'disc' } as any}
                                      value={apiKey} 
                                      onChange={(e) => setApiKey(e.target.value)}
                                      placeholder="AIzaSy..."
                                      className="w-full bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                                    />
                                    {apiKey && (
                                      <p className="text-[11px] text-[var(--text-muted)] leading-tight">
                                        Вы используете собственный ключ.
                                      </p>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-6 py-2 bg-[var(--accent)] text-white rounded-lg font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Готово
                </button>
              </div>
            </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
