import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import {
  RSAencrypt,
  decrypt,
  encrypt,
  generateKey,
} from "../lib/encryptdecrypt";
import { db } from "../firebase";
import {
  Timestamp,
  arrayUnion,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { v4 as uuid } from "uuid";
import { ChatLockContext } from "../context/ChatLock";
import { acceptMsg, cancelMsg } from "../lib/autoMsg";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 3,
};

const Message = ({ message }) => {
  const { currentUser } = useContext(AuthContext);
  const { data } = useContext(ChatContext);
  const { lockMsgArray, setChatLock } = useContext(ChatLockContext);

  const isOwner = message.senderId === currentUser.uid ? true : false;

  const [userSelect, setUserSelect] = useState("");
  const [imageLock, setImageLock] = useState(false);

  const ref = useRef();

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });

    if (Array.isArray(lockMsgArray)) {
      lockMsgArray.forEach((id) => {
        if (id === message.id) {
          setImageLock(true);
        }
      });
    }

    if (message.img) {
      setChatLock(true);
    } else {
      setChatLock(false);
    }
  }, [message]);

  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const modalPassword = async (e) => {
    e.preventDefault();
    const PASS = decrypt(currentUser.password, currentUser.e_KEY);

    const KEY = generateKey();
    const EncriptKEY = RSAencrypt(KEY);

    if (e.target[0].value === PASS) {
      setImageLock(false);
      //Remove Lock
      await updateDoc(doc(db, "userChats", currentUser.uid), {
        [data.chatId + ".lock"]: false,
        [data.chatId + ".msgId"]: "null",
      });

      await updateDoc(doc(db, "userChats", data.user.uid), {
        [data.chatId + ".lock"]: false,
        [data.chatId + ".msgId"]: "null",
      });

      //send auto message
      if (userSelect === "accept") {
        const EncTest = encrypt(acceptMsg, KEY);

        await updateDoc(doc(db, "userChats", currentUser.uid), {
          [data.chatId + ".lastMessage"]: {
            text: EncTest,
            e_KEY: EncriptKEY,
          },
          [data.chatId + ".date"]: serverTimestamp(),
        });

        await updateDoc(doc(db, "userChats", data.user.uid), {
          [data.chatId + ".lastMessage"]: {
            text: EncTest,
            e_KEY: EncriptKEY,
          },
          [data.chatId + ".date"]: serverTimestamp(),
        });

        await updateDoc(doc(db, "chats", data.chatId), {
          messages: arrayUnion({
            id: uuid(),
            text: EncTest,
            e_KEY: EncriptKEY,
            senderId: currentUser.uid,
            date: Timestamp.now(),
          }),
        });
      } else if (userSelect === "cancle") {
        const EncTest = encrypt(cancelMsg, KEY);

        await updateDoc(doc(db, "userChats", currentUser.uid), {
          [data.chatId + ".lastMessage"]: {
            text: EncTest,
            e_KEY: EncriptKEY,
          },
          [data.chatId + ".date"]: serverTimestamp(),
        });

        await updateDoc(doc(db, "userChats", data.user.uid), {
          [data.chatId + ".lastMessage"]: {
            text: EncTest,
            e_KEY: EncriptKEY,
          },
          [data.chatId + ".date"]: serverTimestamp(),
        });

        await updateDoc(doc(db, "chats", data.chatId), {
          messages: arrayUnion({
            id: uuid(),
            text: EncTest,
            e_KEY: EncriptKEY,
            senderId: currentUser.uid,
            date: Timestamp.now(),
          }),
        });
      }

      handleClose();
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <div className="show_image_ps_container">
            <Typography
              sx={{ color: "#5d5b8d", fontWeight: "bold" }}
              id="modal-modal-title"
              variant="h6"
              component="h2"
            >
              Enter Your Password
            </Typography>
            <form onSubmit={modalPassword}>
              <input type="password" placeholder="Enter your password" />
              <button type="submit">submit</button>
            </form>
          </div>
        </Box>
      </Modal>
      <div
        ref={ref}
        className={`message ${message.senderId === currentUser.uid && "owner"}`}
      >
        <div className="messageInfo">
          <img
            src={
              message.senderId === currentUser.uid
                ? currentUser.photoURL
                : data.user.photoURL
            }
            alt=""
          />
          {/* <span>just now</span> */}
        </div>
        <div className="messageContent">
          {message.text && <p>{decrypt(message.text, message.e_KEY)}</p>}
          {message.img ? (
            isOwner ? (
              <div className="messageImage">
                <img src={decrypt(message.img, message.e_KEY)} alt="" />
              </div>
            ) : (
              <div className="messageImage">
                <img src={decrypt(message.img, message.e_KEY)} alt="" />
                {imageLock && (
                  <div className="messageImageButtons">
                    <button
                      className="image_accept"
                      onClick={() => {
                        setUserSelect("accept");
                        handleOpen();
                      }}
                    >
                      Accept
                    </button>
                    <button
                      className="image_cancle"
                      onClick={() => {
                        setUserSelect("cancle");
                        handleOpen();
                      }}
                    >
                      Cancle
                    </button>
                  </div>
                )}
              </div>
            )
          ) : null}
        </div>
      </div>
    </>
  );
};

export default Message;
