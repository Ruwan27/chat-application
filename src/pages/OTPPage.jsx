import React, { useContext, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import OtpInput from "react-otp-input";
import { auth, db } from "../firebase";
import {
  RecaptchaVerifier,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signOut,
} from "firebase/auth";
// import "react-phone-input-2/lib/style.css";
import { toast, Toaster } from "react-hot-toast";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { AuthContext } from "../context/AuthContext";
import { encrypt, generateKey, RSAencrypt } from "../lib/encryptdecrypt";

function OTPPage() {
  const location = useLocation();
  const user = location.state;

  const navigate = useNavigate();
  const { setCurrentUser } = useContext(AuthContext);

  const [otp, setOtp] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);

  const Phone = user.phone;

  function onCaptchaVerify() {
    window.recaptchaVerifier = new RecaptchaVerifier(
      "recaptcha-container",
      {
        size: "normal",
        callback: (response) => {
          setCaptchaVerified(true);
          // reCAPTCHA solved, allow signInWithPhoneNumber.
          // ...
        },
        "expired-callback": () => {
          setCaptchaVerified(false);
          // Response expired. Ask user to solve reCAPTCHA again.
          // ...
        },
      },
      auth
    );
  }

  function onPhoneVerify() {
    !captchaVerified && onCaptchaVerify();
    const appVerifier = window.recaptchaVerifier;

    signInWithPhoneNumber(auth, Phone, appVerifier)
      .then((confirmationResult) => {
        window.confirmationResult = confirmationResult;

        toast.success(`OTP sent to ${Phone}`);
        setShowOTP(true);
      })
      .catch((error) => {
        console.log("hi", error);

        toast.error(`Failed to send OTP to ${Phone}`);
      });
  }

  async function onOTPVerify() {
    window.confirmationResult
      .confirm(otp)
      .then(async (res) => {
        // console.log(res);

        toast.success(`OTP verified for ${Phone}`);
        if (user.login) {
          await logIn();
        } else {
          await signUp();
        }
        // console.log("success");
      })
      .catch((err) => {
        // console.log("hee", err);
        toast.error("OTP verification failed");
        setShowOTP(false);
      });
  }

  const Email = user.email;
  const password = user.password;

  const logIn = async () => {
    //clear otp auth details
    await signOut(auth);

    const KEY = generateKey();
    const EncriptKEY = RSAencrypt(KEY);

    try {
      signInWithEmailAndPassword(auth, Email, password)
        .then((userCredential) => {
          // Signed in
          user.uid = userCredential.user.uid;

          try {
            const docRef = doc(db, "users", user.uid);
            getDoc(docRef)
              .then((doc) => {
                if (doc.exists) {
                  const userData = doc.data();
                  // console.log("Document data:", doc.data());

                  user.photoURL = userData.photoURL;
                  user.nic = userData.nic;
                  user.displayName = userData.displayName;

                  //Data Encrypt
                  user.phone = "can't show";
                  user.password = encrypt(user.password, KEY);
                  user.e_KEY = EncriptKEY;
                  user.nic = "can't show";

                  localStorage.setItem("user", JSON.stringify(user));
                  setCurrentUser(user);
                  setTimeout(() => {
                    navigate("/");
                  }, 1000);
                } else {
                  // doc.data() will be undefined in this case
                  toast.error("user not exists");
                  // console.log("No such document!");
                }
              })
              .catch((error) => {
                // console.log("Error getting document:", error);
                toast.error("server error");
              });
          } catch (error) {}
          // ...
        })
        .catch((error) => {
          const errorMessage = error.message;
          toast.error(errorMessage);
          navigate("/login");
        });
    } catch (err) {
      toast.error("Login error");
    }
  };

  const signUp = async () => {
    //clear otp auth details
    await signOut(auth);

    const KEY = generateKey();
    const EncriptKEY = RSAencrypt(KEY);

    createUserWithEmailAndPassword(auth, Email, password)
      .then(async (userCredentials) => {
        user.uid = userCredentials.user.uid;
        //create user on firestore
        try {
          setDoc(doc(db, "users", userCredentials.user.uid), {
            uid: userCredentials.user.uid,
            displayName: user.displayName,
            email: user.email,
            phone: user.phone,
            nic: user.nic,
            photoURL: user.photoURL,
          }).then(() => {
            // Data Encrypt
            user.password = encrypt(user.password, KEY);
            user.e_KEY = EncriptKEY;
            user.phone = "can't show";
            user.nic = "can't show";

            localStorage.setItem("user", JSON.stringify(user));
            setCurrentUser(user);
          });

          // create empty user chats on firestore
          await setDoc(doc(db, "userChats", userCredentials.user.uid), {});
          setTimeout(() => {
            navigate("/");
          }, 1000);
        } catch (error) {}
      })
      .catch((error) => {
        // console.log(error);
        toast.error("server error");
      });
  };

  return (
    <div className="otp_container">
      <section>
        <Toaster toastOptions={{ duration: 4000 }} />
        {showOTP ? (
          <h1>Verify your OTP here</h1>
        ) : (
          <h1>Verify your Phone number</h1>
        )}

        <div id="recaptcha-container"></div>

        {showOTP ? (
          <div className="otp_input_container">
            <p>OTP Code</p>
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              otpType="number"
              renderSeparator={<span></span>}
              shouldAutoFocus
              renderInput={(props) => (
                <input className="otp_input" {...props} />
              )}
            />
            <button onClick={onOTPVerify}>Verify</button>
          </div>
        ) : (
          <div>
            <button onClick={onPhoneVerify}>GET OTP</button>
          </div>
        )}
      </section>
    </div>
  );
}

export default OTPPage;
