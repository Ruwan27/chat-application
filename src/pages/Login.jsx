import React from "react";
import { useNavigate, Link } from "react-router-dom";
import users from "../db/data";

const Login = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = e.target[0].value;
    const password = e.target[1].value;

    const selectUser = await users.find((user) => user.Email === email);

    if (selectUser) {
      const phone = selectUser.Phone;

      const user = { email, password, phone, login: true };

      navigateOTP(user);
    }
  };

  const navigateOTP = (user) => {
    navigate("/otp", { state: user });
  };

  return (
    <div className="formContainer">
      <div className="formWrapper">
        <span className="logo">Login</span>
        {/* <span className="title">Login</span> */}
        <form onSubmit={handleSubmit}>
          <input type="email" placeholder="email" />
          <input type="password" placeholder="password" />
          <button>Sign in</button>
        </form>
        <p>
          You don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
