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

  const [input, setInput] =
    useState("");

  const [isProcessing, setIsProcessing] =
    useState(false);

  const messagesRef =
    useRef<HTMLDivElement>(null);

  const operationRef =
    useRef<AbortController | null>(null);

  // Automatically scroll to the latest
  // message or processing indicator.

  useEffect(() => {
    const container =
      messagesRef.current;

    if (container) {
      container.scrollTop =
        container.scrollHeight;
    }
  }, [messages, isProcessing]);

  // Cancel unfinished chat operations
  // when the component unmounts.

  useEffect(() => {
    return () => {
      operationRef.current?.abort();

      operationRef.current = null;
    };
  }, []);

  async function sendMessage(
    value: string
  ): Promise<void> {
    const message = value.trim();

    if (
      !message ||
      message.length > 1000 ||
      operationRef.current !== null
    ) {
      return;
    }

    const controller =
      new AbortController();

    operationRef.current = controller;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");

    setIsProcessing(true);

    try {
      const response =
        await generateCopilotResponse(
          message,
          controller.signal
        );

      if (
        controller.signal.aborted ||
        operationRef.current !== controller
      ) {
        return;
      }

      const assistantMessage:
        ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response,
        };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch {
      if (
        !controller.signal.aborted &&
        operationRef.current === controller
      ) {
        setMessages((previous) => [
          ...previous,
          {
            id: crypto.randomUUID(),

            role: "assistant",

            content:
              "Unable to complete the operation.",
          },
        ]);
      }
    } finally {
      if (
        operationRef.current === controller
      ) {
        operationRef.current = null;

        setIsProcessing(false);
      }
    }
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    void sendMessage(input);
  }

  function clearChat() {
    operationRef.current?.abort();

    operationRef.current = null;

    setMessages(initialMessages);

    setInput("");

    setIsProcessing(false);
  }

  return (
    <aside className="panel chat-copilot">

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

      <div
        className="chat-messages"
        ref={messagesRef}
        role="log"
        aria-label="Chat message history"
        aria-live="polite"
        aria-busy={isProcessing}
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

        {isProcessing && (
          <article
            className="chat-message assistant"
          >
            <span className="message-role">
              Copilot
            </span>

            <p className="message-content">
              Processing request...
            </p>
          </article>
        )}
      </div>

      <div className="suggested-commands">
        <p>Suggested commands</p>

        {suggestedCommands.map((command) => (
          <button
            type="button"
            key={command}
            disabled={isProcessing}
            onClick={() => {
              void sendMessage(command);
            }}
            style={{
              opacity:
                isProcessing ? 0.5 : 1,

              cursor:
                isProcessing
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {command}
          </button>
        ))}
      </div>

      <form
        className="chat-input-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          aria-label="Chat message"
          placeholder={
            isProcessing
              ? "Processing request..."
              : "Ask about evidence..."
          }
          maxLength={1000}
          disabled={isProcessing}
          value={input}
          onChange={(event) =>
            setInput(event.target.value)
          }
        />

        <button
          type="submit"
          disabled={
            !input.trim() ||
            isProcessing
          }
        >
          Send
        </button>
      </form>

      <p className="chat-disclaimer">
        Responses use simulated evidence.
        Approved drafts are saved in this browser.
      </p>
    </aside>
  );
}

export default ChatCopilot;
