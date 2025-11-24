import React, { useContext, useEffect, useState } from "react";
import {
  collection,
  query,
  getDocs,
  setDoc,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { AuthContext } from "../context/AuthContext";
import { Toaster, toast } from "react-hot-toast";

const ChatUsers = () => {
  const [users, setUsers] = useState([]);

  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    const getAllUsers = async () => {
      const q = query(collection(db, "users"));

      try {
        const UsersData = [];
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
          UsersData.push(doc.data());
        });
        setUsers(UsersData);
      } catch (err) {
        // console.log(err);
        toast.error("can not find any user");
      }
    };

    getAllUsers();
  }, []);

  const handleSelect = async (user) => {
    //check whether the group(chats in firestore) exists, if not create
    const combinedId =
      currentUser.uid > user.uid
        ? currentUser.uid + user.uid
        : user.uid + currentUser.uid;
    try {
      const res = await getDoc(doc(db, "chats", combinedId));

      if (!res.exists()) {
        //create a chat in chats collection
        await setDoc(doc(db, "chats", combinedId), { messages: [] });

        //create user chats
        await updateDoc(doc(db, "userChats", currentUser.uid), {
          [combinedId + ".userInfo"]: {
            uid: user.uid,
            displayName: user.displayName,
            photoURL: user.photoURL,
          },
          [combinedId + ".date"]: serverTimestamp(),
        });

        await updateDoc(doc(db, "userChats", user.uid), {
          [combinedId + ".userInfo"]: {
            uid: currentUser.uid,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
          },
          [combinedId + ".date"]: serverTimestamp(),
        });
      }
    } catch (err) {}
  };
  return (
    <div>
      <Toaster toastOptions={{ duration: 5000 }} />
      {users?.map((user) => (
        <div
          key={user.uid}
          className="userChat"
          onClick={() => handleSelect(user)}
        >
          <img src={user.photoURL} alt="" />
          <div className="userChatInfo">
            <span>{user.displayName}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatUsers;
