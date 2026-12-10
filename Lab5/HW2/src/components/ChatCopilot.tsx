import {
  useState,
  useEffect,
  useRef,
} from "react";

import type { FormEvent } from "react";

import {
  generateCopilotResponse,
  suggestedCommands,
  welcomeMessage,
} from "../utils/chatCopilot";

import type {
  ChatMessage,
} from "../utils/chatCopilot";

import "./ChatCopilot.css";

const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content: welcomeMessage,
  },
];

function ChatCopilot() {
  const [messages, setMessages] =
    useState<ChatMessage[]>(initialMessages);

  const [input, setInput] = useState("");

  const messagesRef =
    useRef<HTMLDivElement>(null);

  // Keep the latest message visible.

  useEffect(() => {
    const container = messagesRef.current;

    if (container) {
      container.scrollTop =
        container.scrollHeight;
    }
  }, [messages]);

  function sendMessage(value: string) {
    const message = value.trim();

    if (!message || message.length > 1000) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: generateCopilotResponse(message),
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    sendMessage(input);
  }

  function clearChat() {
    setMessages(initialMessages);
    setInput("");
  }

  return (
    <aside className="panel chat-copilot">

      {/* Chat header */}

      <div className="chat-header">
        <div>
          <h2>Chat Copilot</h2>

          <span className="chat-mode">
            Local Command Mode
          </span>
        </div>

        <button
          type="button"
          className="clear-chat-button"
          onClick={clearChat}
        >
          Clear Chat
        </button>
      </div>

      {/* Chat message history */}

      <div
        className="chat-messages"
        ref={messagesRef}
        role="log"
        aria-label="Chat message history"
        aria-live="polite"
      >
        {messages.map((message) => (
          <article
            key={message.id}
            className={
              `chat-message ${message.role}`
            }
          >
            <span className="message-role">
              {message.role === "user"
                ? "You"
                : "Copilot"}
            </span>

            <p className="message-content">
              {message.content}
            </p>
          </article>
        ))}
      </div>

      {/* Suggested commands */}

      <div className="suggested-commands">
        <p>Suggested commands</p>

        {suggestedCommands.map((command) => (
          <button
            type="button"
            key={command}
            onClick={() =>
              sendMessage(command)
            }
          >
            {command}
          </button>
        ))}
      </div>

      {/* Message input */}

      <form
        className="chat-input-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          aria-label="Chat message"
          placeholder="Ask about evidence..."
          maxLength={1000}
          value={input}
          onChange={(event) =>
            setInput(event.target.value)
          }
        />

        <button
          type="submit"
          disabled={!input.trim()}
        >
          Send
        </button>
      </form>

      <p className="chat-disclaimer">
        Responses use local simulated evidence.
        Approved drafts are saved in this browser.
      </p>
    </aside>
  );
}

export default ChatCopilot;
