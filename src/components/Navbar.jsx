import React, { useContext } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";

const Navbar = () => {
  const { currentUser, setCurrentUser } = useContext(AuthContext);

  const navigate = useNavigate();

  const logOut = () => {
    signOut(auth)
      .then(() => {
        // Sign-out successful.
        localStorage.removeItem("user");
        setCurrentUser({});
        navigate("/login");
      })
      .catch((error) => {
        // An error happened.
        // console.log(error);
        toast.error("can not log out");
      });
  };

  return (
    <div className="navbar">
      <Toaster toastOptions={{ duration: 5000 }} />
      <span className="logo"></span>
      <div className="user">
        <img src={currentUser.photoURL} alt="" />
        <span>{currentUser.displayName}</span>
        <button onClick={logOut}>logout</button>
      </div>
    </div>
  );
};

export default Navbar;
