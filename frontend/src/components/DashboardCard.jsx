import React from "react";

const DashboardCard = ({ title, children }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition w-full sm:w-[48%] lg:w-[31%]">
      <h2 className="text-xl font-bold mb-4 text-gray-700">{title}</h2>
      {children}
    </div>
  );
};

export default DashboardCard;
