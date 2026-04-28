import { useEffect, useRef } from 'react';
import type { InterviewMessage } from '../types';

interface Props {
  messages: InterviewMessage[];
  isStreaming: boolean;
}

export function ChatWindow({ messages, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-window">
      {messages.length === 0 && (
        <div className="chat-empty">面试官正在准备中，请稍候...</div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {isStreaming && messages[messages.length - 1]?.role !== 'assistant' && (
        <div className="typing-indicator">
          <span /><span /><span />
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

function MessageBubble({ message }: { message: InterviewMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`message ${isUser ? 'message-user' : 'message-assistant'}`}>
      <div className="message-role">{isUser ? '你' : '面试官'}</div>
      <div className="message-content">
        {message.content.split('\n').map((line, i) => (
          <span key={i}>{line}{i < message.content.split('\n').length - 1 && <br />}</span>
        ))}
      </div>
    </div>
  );
}
