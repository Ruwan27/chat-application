import React, { useState } from "react";
import Add from "../img/addAvatar.png";
import { storage } from "../firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useNavigate, Link } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import users from "../db/data";

const Register = () => {
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedImageName, setSelectedImageName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const displayName = e.target[0].value;
    const nic = e.target[1].value;
    const email = e.target[2].value;
    const password = e.target[3].value;
    const cpassword = e.target[4].value;
    // const file = e.target[5].files[0];

    const selectUser = await users.find((user) => user.NIC === nic);

    if (selectUser) {
      const phone = selectUser.Phone;

      if (password === cpassword) {
        setLoading(true);
        const user = { displayName, nic, email, password, phone };

        navigateOTP(user);
      } else {
        toast.error("passwords didn't match");
      }
    } else {
      toast.error("not a correct user");
    }
  };

  const navigateOTP = (user) => {
    navigate("/otp", { state: user });
  };

  return (
    <>
      <Toaster toastOptions={{ duration: 5000 }} />
      <div className="formContainer">
        <div className="formWrapper">
          <span className="logo">Register</span>
          {/* <span className="title">Register</span> */}
          <form onSubmit={handleSubmit}>
            <input required type="text" placeholder="display name" />
            <input required type="text" placeholder="NIC" />
            <input required type="email" placeholder="email" />
            <input required type="password" placeholder="password" />
            <input required type="password" placeholder="confirm password" />

            <button disabled={loading}>Sign up</button>
            {loading && <p>Uploading image please wait...</p>}
          </form>
          <p>
            You do have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Register;
