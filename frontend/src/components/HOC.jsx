import React, { useState } from "react";
import Sidebar from "./SideBar";

const HighOrderComponent = (WrappedComponent) => {
  return function HOC(props) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
      <>
        <div className="flex min-h-screen bg-gray-50 overflow-hidden">
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />
          <div className="flex-1 lg:ml-64">
            <div className="h-screen overflow-y-auto no-scrollbar p-4">
              <WrappedComponent
                {...props}
                onMenuClick={() => setSidebarOpen(true)}
              />
            </div>
          </div>
        </div>
        <style jsx>{`
          /* Hide vertical scrollbar */
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }

          .no-scrollbar {
            -ms-overflow-style: none; 
            scrollbar-width: none;
          }
        `}</style>
      </>
    );
  };
};

export default HighOrderComponent;
