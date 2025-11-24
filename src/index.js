import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthContextProvider } from "./context/AuthContext";
import { ChatContextProvider } from "./context/ChatContext";
import { ChatLockContextProvider } from "./context/ChatLock";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <AuthContextProvider>
    <ChatContextProvider>
      <ChatLockContextProvider>
        <React.StrictMode>
          <App />
        </React.StrictMode>
      </ChatLockContextProvider>
    </ChatContextProvider>
  </AuthContextProvider>
);
