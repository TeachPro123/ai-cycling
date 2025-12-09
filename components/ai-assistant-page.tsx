"use client"

import { useState, useRef, useEffect } from "react"
import { ArrowLeft, Send, Mic, Bot, User, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface AIAssistantPageProps {
  onBack: () => void
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const quickQuestions = ["推荐一条适合新手的路线", "今天适合骑行吗？", "故宫周边有什么景点？", "骑行需要注意什么？"]

export function AIAssistantPage({ onBack }: AIAssistantPageProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "你好！我是 AIRide 智能骑行助手，可以为你推荐路线、解答骑行问题、介绍沿途景点文化。有什么可以帮你的吗？",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    // 模拟AI回复
    setTimeout(() => {
      const aiResponses: Record<string, string> = {
        推荐: "根据当前天气和你的骑行经验，我推荐「滨水绿道线」。这条路线全长6.8公里，难度简单，沿途风景优美，非常适合休闲骑行。路线途经亮马河，你可以欣赏城市绿色走廊的美景。",
        新手: "作为新手，我推荐「宝藏小店线」。这条路线只有5.2公里，难度简单，途经南锣鼓巷和五道营胡同，可以边骑边逛特色小店，非常适合初次尝试。",
        天气: "今天天气晴朗，气温25°C，非常适合骑行！建议选择清晨或傍晚时段出行，避开正午高温。记得做好防晒，带好水。",
        故宫: "故宫周边景点丰富！包括：天安门广场、国家大剧院、景山公园、北海公园等。我推荐「文艺博览线」，可以串联故宫、国家大剧院和798艺术区，体验历史与现代的碰撞。",
        注意: "骑行安全小贴士：\n1. 佩戴头盔，保护安全\n2. 遵守交通规则，靠右行驶\n3. 夜间骑行开启车灯\n4. 保持安全车距\n5. 随身携带水和手机",
      }

      let response =
        "感谢你的提问！关于骑行，我可以为你推荐路线、介绍景点文化、提供骑行建议。你可以问我更具体的问题，比如「推荐一条适合新手的路线」或「今天适合骑行吗」。"

      for (const [key, value] of Object.entries(aiResponses)) {
        if (userMessage.content.includes(key)) {
          response = value
          break
        }
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
      setIsTyping(false)
    }, 1000)
  }

  const handleQuickQuestion = (question: string) => {
    setInputValue(question)
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-border/50">
        <Button variant="ghost" size="icon" onClick={onBack} className="w-9 h-9 rounded-full">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">AI 骑行助手</h1>
            <p className="text-xs text-muted-foreground">基于大语言模型</p>
          </div>
        </div>
        <div className="ml-auto">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto hide-scrollbar p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === "user" ? "bg-primary" : "bg-primary/10"
              }`}
            >
              {message.role === "user" ? (
                <User className="w-4 h-4 text-primary-foreground" />
              ) : (
                <Bot className="w-4 h-4 text-primary" />
              )}
            </div>
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                message.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"
              }`}
            >
              <p className="text-sm whitespace-pre-line">{message.content}</p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                <span
                  className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Quick Questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-muted-foreground mb-2">快捷提问：</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question) => (
              <button
                key={question}
                onClick={() => handleQuickQuestion(question)}
                className="px-3 py-1.5 rounded-full bg-muted/50 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-border/50 bg-card/50">
        <div className="flex gap-2">
          <Button variant="secondary" size="icon" className="w-11 h-11 rounded-xl flex-shrink-0">
            <Mic className="w-5 h-5" />
          </Button>
          <div className="flex-1 relative">
            <Input
              placeholder="输入你的问题..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="h-11 rounded-xl bg-muted/50 border-0 pr-12 focus-visible:ring-1 focus-visible:ring-primary/50"
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
