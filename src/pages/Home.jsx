import React from "react";
import SidebarLeft from "../components/SidebarLeft";
import Chat from "../components/Chat";
import SidebarRight from "../components/SidebarRight";

const Home = () => {
  return (
    <div className="home">
      <div className="container">
        <SidebarLeft />
        <Chat />
        <SidebarRight />
      </div>
    </div>
  );
};

export default Home;
