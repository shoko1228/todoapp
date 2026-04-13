"use client";

import { useState, useEffect, useRef } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch {
        setTodos([]);
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text: trimmed,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-[#fff0f6] flex items-start justify-center pt-16 pb-16 px-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-[#d46fa0]">
            ✿ タスク
          </h1>
          <p className="mt-1 text-sm text-[#e8a0c0]">
            {activeCount > 0
              ? `残り ${activeCount} 件`
              : todos.length > 0
              ? "すべて完了しました 🎉"
              : "タスクを追加してください"}
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onCompositionStart={() => { isComposingRef.current = true; }}
            onCompositionEnd={() => { isComposingRef.current = false; }}
            onKeyDown={(e) => e.key === "Enter" && !isComposingRef.current && addTodo()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 rounded-2xl border-2 border-[#f9c6dd] bg-white text-[#b05080] placeholder-[#f0b0cc] text-sm focus:outline-none focus:ring-2 focus:ring-[#f9a8d4] focus:border-transparent transition"
          />
          <button
            onClick={addTodo}
            disabled={!input.trim()}
            className="px-5 py-3 bg-[#f472b6] text-white rounded-2xl text-sm font-medium hover:bg-[#ec4899] disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
          >
            追加
          </button>
        </div>

        {/* Filter tabs */}
        {todos.length > 0 && (
          <div className="flex gap-1 mb-4 bg-[#fce7f3] p-1 rounded-xl">
            {(["all", "active", "completed"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition ${
                  filter === f
                    ? "bg-white text-[#d46fa0] shadow-sm"
                    : "text-[#e8a0c0] hover:text-[#d46fa0]"
                }`}
              >
                {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
              </button>
            ))}
          </div>
        )}

        {/* Todo list */}
        <div className="space-y-2">
          {filteredTodos.length === 0 && (
            <div className="text-center py-12 text-[#f0c0d8] text-sm">
              {filter === "completed"
                ? "完了済みのタスクはありません"
                : filter === "active"
                ? "未完了のタスクはありません"
                : "タスクがありません"}
            </div>
          )}

          {filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className={`group flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${
                todo.completed
                  ? "bg-[#f0f9ff] border-[#bae6fd]"
                  : "bg-white border-[#f9c6dd] hover:border-[#f472b6] hover:shadow-md hover:shadow-pink-100"
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  todo.completed
                    ? "bg-[#67e8f9] border-[#67e8f9]"
                    : "border-[#f9a8d4] hover:border-[#f472b6]"
                }`}
                aria-label={todo.completed ? "未完了に戻す" : "完了にする"}
              >
                {todo.completed && (
                  <svg
                    className="w-2.5 h-2.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              {/* Text */}
              <span
                className={`flex-1 text-sm leading-relaxed transition-all ${
                  todo.completed
                    ? "line-through text-[#94d5e8]"
                    : "text-[#c05888]"
                }`}
              >
                {todo.text}
              </span>

              {/* Delete button */}
              <button
                onClick={() => deleteTodo(todo.id)}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 text-[#f9c6dd] hover:text-[#fb7185] rounded-lg transition-all"
                aria-label="削除"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        {todos.some((t) => t.completed) && (
          <div className="mt-4 text-right">
            <button
              onClick={() => setTodos((prev) => prev.filter((t) => !t.completed))}
              className="text-xs text-[#f0c0d8] hover:text-[#fb7185] transition"
            >
              完了済みをすべて削除
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
