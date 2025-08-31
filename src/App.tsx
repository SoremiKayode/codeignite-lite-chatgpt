import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";

const App: React.FC = () => {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  return (
    <div className="app">
      <Sidebar
        activeChatId={activeChatId}
        onSelect={(id) => setActiveChatId(id)}
        onNewChat={(id) => setActiveChatId(id)}
      />
      <ChatWindow
        activeChatId={activeChatId}
        onCreateFirstChat={(id) => setActiveChatId(id)}
      />
    </div>
  );
};

export default App;
