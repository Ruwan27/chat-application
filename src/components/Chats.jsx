import { doc, onSnapshot } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import { db } from "../firebase";
import { decrypt } from "../lib/encryptdecrypt";
import { ChatLockContext } from "../context/ChatLock";

const Chats = () => {
  const [chats, setChats] = useState([]);

  const { currentUser } = useContext(AuthContext);
  const { setChatLock, setChatLockArray, setLockMsgArray } =
    useContext(ChatLockContext);
  const { dispatch } = useContext(ChatContext);

  useEffect(() => {
    const getChats = () => {
      const unsub = onSnapshot(doc(db, "userChats", currentUser.uid), (doc) => {
        setChats(doc.data());
        const lockChatIds = [];
        const lockMsgIds = [];
        // console.log("re-fetch-chats");
        Object.entries(doc.data())?.forEach((e) => {
          if (e[1].lock) {
            lockChatIds.push(e[0]);
          }
          if (e[1].msgId) {
            if (e[1].msgId !== "null") {
              lockMsgIds.push(e[1].msgId);
            }
          }
        });
        // console.log(lockChatIds);
        setChatLockArray(lockChatIds);
        setLockMsgArray(lockMsgIds);
      });

      return () => {
        unsub();
      };
    };

    currentUser.uid && getChats();
  }, [currentUser.uid]);

  const handleSelect = (u, lock) => {
    if (lock) {
      setChatLock(true);
    } else {
      setChatLock(false);
    }
    dispatch({ type: "CHANGE_USER", payload: u });
  };

  return (
    <div className="chats">
      {Object.entries(chats)
        ?.sort((a, b) => b[1].date - a[1].date)
        .map((chat) => (
          <div
            className="userChat"
            key={chat[0]}
            onClick={() => handleSelect(chat[1].userInfo, chat[1].lock)}
          >
            <img src={chat[1].userInfo.photoURL} alt="" />
            <div className="userChatInfo">
              <span>{chat[1].userInfo.displayName}</span>
              <p>
                {chat[1].lastMessage
                  ? String(
                      decrypt(
                        chat[1].lastMessage.text,
                        chat[1].lastMessage.e_KEY
                      )
                    ).substring(0, 12)
                  : null}
                {chat[1].lastMessage
                  ? String(
                      decrypt(
                        chat[1].lastMessage.text,
                        chat[1].lastMessage.e_KEY
                      )
                    ).length > 12
                    ? "..."
                    : null
                  : null}
              </p>
            </div>
          </div>
        ))}
    </div>
  );
};

export default Chats;
