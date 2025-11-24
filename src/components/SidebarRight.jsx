import React from "react";
import Search from "./Search";
import ChatUsers from "./ChatUsers";

const SidebarRight = () => {
  return (
    <div className="sidebar">
      <Search />
      <ChatUsers />
    </div>
  );
};

export default SidebarRight;
