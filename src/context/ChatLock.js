import { createContext, useState } from "react";

export const ChatLockContext = createContext();

export const ChatLockContextProvider = ({ children }) => {
  const [chatLock, setChatLock] = useState(true);
  const [chatLockArray, setChatLockArray] = useState([]);
  const [lockMsgArray, setLockMsgArray] = useState([]);

  return (
    <ChatLockContext.Provider
      value={{
        chatLock,
        setChatLock,
        chatLockArray,
        setChatLockArray,
        lockMsgArray,
        setLockMsgArray,
      }}
    >
      {children}
    </ChatLockContext.Provider>
  );
};
