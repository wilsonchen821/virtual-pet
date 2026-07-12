import { useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { ChatMessage, PetCharacter, PetMood, PetSettings, PetStats } from "../types/pet";

interface ChatPanelProps {
  petName: string;
  character: PetCharacter;
  mood: PetMood;
  stats: PetStats;
  llmSettings: PetSettings["llm"];
  messages: ChatMessage[];
  onSetMessages: (updater: (history: ChatMessage[]) => ChatMessage[]) => void;
}

interface BackendChatMessage {
  role: "user" | "assistant";
  content: string;
}

function createMessage(role: "user" | "assistant", content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content,
    createdAt: Date.now(),
  };
}

export function ChatPanel({
  petName,
  character,
  mood,
  stats,
  llmSettings,
  messages,
  onSetMessages,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const canSend = draft.trim().length > 0 && !isSending;
  const intro = useMemo(() => {
    if (messages.length) return null;
    return `${petName} is listening. Ask about their mood, tell them about your day, or just say hi.`;
  }, [messages.length, petName]);

  const send = async () => {
    const content = draft.trim();
    if (!content || isSending) return;

    const userMessage = createMessage("user", content);
    const nextMessages = [...messages, userMessage].slice(-40);
    onSetMessages(() => nextMessages);
    setDraft("");
    setError(null);
    setIsSending(true);

    try {
      const backendMessages: BackendChatMessage[] = nextMessages.map((message) => ({
        role: message.role,
        content: message.content,
      }));

      const reply = await invoke<string>("chat_with_pet", {
        petName,
        species: character.species,
        personality: character.personality,
        mood,
        hunger: Math.round(stats.hunger),
        happiness: Math.round(stats.happiness),
        energy: Math.round(stats.energy),
        apiKey: llmSettings.apiKey.trim(),
        model: llmSettings.model.trim(),
        baseUrl: llmSettings.baseUrl.trim(),
        messages: backendMessages,
      });

      const assistantMessage = createMessage("assistant", reply);
      onSetMessages((history) => [...history, assistantMessage]);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      onSetMessages((history) => [
        ...history,
        createMessage(
          "assistant",
          "I want to chat, but my LLM connection is not ready yet. Add an API key in Settings, then try again.",
        ),
      ]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  return (
    <section className="dashboard-panel chat-panel">
      <div className="panel-heading">
        <p className="eyebrow">Chat</p>
        <h2>Talk with {petName}</h2>
        <p>Replies use the selected pet, mood, and care stats. Add an API key in Settings to start chatting.</p>
      </div>

      <div className="chat-thread" aria-live="polite">
        {intro && <div className="chat-empty">{intro}</div>}
        {messages.map((message) => (
          <div className={`chat-message ${message.role}`} key={message.id}>
            <span>{message.role === "user" ? "You" : petName}</span>
            <p>{message.content}</p>
          </div>
        ))}
        {isSending && (
          <div className="chat-message assistant pending">
            <span>{petName}</span>
            <p>Thinking...</p>
          </div>
        )}
      </div>

      {error && <p className="inline-error">{error}</p>}

      <form
        className="chat-input-row"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <input
          ref={inputRef}
          value={draft}
          maxLength={500}
          placeholder={`Message ${petName}`}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="primary-action" disabled={!canSend}>
          {isSending ? "Sending" : "Send"}
        </button>
      </form>
    </section>
  );
}
