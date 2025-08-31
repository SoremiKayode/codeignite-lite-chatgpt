import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

interface Props {
  role: "user" | "assistant";
  content: string;
}

const MessageBubble: React.FC<Props> = ({ role, content }) => {
  const isUser = role === "user";
  return (
    <div className={`msg ${isUser ? "user" : "assistant"}`}>
      {!isUser && (
        <div className="assistant-avatar">🤖</div>
      )}
      <div className="bubble">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            pre: ({ node, ...props }) => <pre className="md-pre" {...props} />,
            code: ({ node, inline, className, children, ...props }) => {
              return inline ? (
                <code className={className} {...props}>{children}</code>
              ) : (
                <code className={className} {...props}>{children}</code>
              );
            }
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
};

export default MessageBubble;
