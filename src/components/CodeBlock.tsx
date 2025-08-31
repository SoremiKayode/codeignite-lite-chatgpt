import React, { useEffect, useRef } from "react";
import hljs from "highlight.js";

type Props = {
  language?: string;
  value: string;
};

const CodeBlock: React.FC<Props> = ({ language, value }) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (ref.current) {
      hljs.highlightElement(ref.current as HTMLElement);
    }
  }, [value]);

  return (
    <pre className="code-block">
      <code ref={ref} className={language ? `language-${language}` : undefined}>
        {value}
      </code>
    </pre>
  );
};

export default CodeBlock;
