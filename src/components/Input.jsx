import React, { useContext, useState } from "react";
import Img from "../img/img.png";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import {
  arrayUnion,
  doc,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { db, storage } from "../firebase";
import { v4 as uuid } from "uuid";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { RSAencrypt, encrypt, generateKey } from "../lib/encryptdecrypt";
import { ChatLockContext } from "../context/ChatLock";

const Input = () => {
  const [text, setText] = useState("");
  const [img, setImg] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { currentUser } = useContext(AuthContext);
  const { chatLock, setChatLock } = useContext(ChatLockContext);
  const { data } = useContext(ChatContext);

  // console.log(chatLock);

  const handleSend = async () => {
    let EncTest = "";
    const KEY = generateKey();
    const EncriptKEY = RSAencrypt(KEY);

    // Data Encrypt
    if (text) {
      EncTest = encrypt(text, KEY);
    }

    if (img) {
      setUploading(true);
      setSelectedImage(null);
      const storageRef = ref(storage, uuid());

      await uploadBytesResumable(storageRef, img).then(() => {
        getDownloadURL(storageRef).then(async (downloadURL) => {
          const EncImageUrl = encrypt(downloadURL, KEY);
          const msgId = uuid();
          await updateDoc(doc(db, "chats", data.chatId), {
            messages: arrayUnion({
              id: msgId,
              text: EncTest,
              e_KEY: EncriptKEY,
              senderId: currentUser.uid,
              date: Timestamp.now(),
              img: EncImageUrl,
            }),
          });

          //For Chat Lock
          setChatLock(true);
          await updateDoc(doc(db, "userChats", currentUser.uid), {
            [data.chatId + ".lock"]: true,
            [data.chatId + ".msgId"]: msgId,
            [data.chatId + ".lastMessage"]: {
              text: encrypt("image", KEY),
              e_KEY: EncriptKEY,
            },
            [data.chatId + ".date"]: serverTimestamp(),
          });

          await updateDoc(doc(db, "userChats", data.user.uid), {
            [data.chatId + ".lock"]: true,
            [data.chatId + ".msgId"]: msgId,
            [data.chatId + ".lastMessage"]: {
              text: encrypt("image", KEY),
              e_KEY: EncriptKEY,
            },
            [data.chatId + ".date"]: serverTimestamp(),
          });
          setUploading(false);
        });
      });
    } else {
      await updateDoc(doc(db, "chats", data.chatId), {
        messages: arrayUnion({
          id: uuid(),
          text: EncTest,
          e_KEY: EncriptKEY,
          senderId: currentUser.uid,
          date: Timestamp.now(),
        }),
      });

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
    }

    setText("");
    setImg(null);
  };
  return (
    <>
      {uploading && <p className="image_upload">Uploading image...</p>}
      <div className="input">
        <input
          type="text"
          placeholder="Type something..."
          onChange={(e) => setText(e.target.value)}
          value={text}
        />
        <div className="send">
          <input
            type="file"
            style={{ display: "none" }}
            id="file"
            onChange={(e) => {
              const reader = new FileReader();
              reader.addEventListener("load", () => {
                setSelectedImage(reader.result);
              });
              reader.readAsDataURL(e.target.files[0]);

              setImg(e.target.files[0]);
            }}
          />
          <label htmlFor="file">
            <img src={selectedImage ? selectedImage : Img} alt="" />
          </label>
          <button disabled={uploading || chatLock} onClick={handleSend}>
            Send
          </button>
        </div>
      </div>
    </>
  );
};

export default Input;
