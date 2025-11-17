import React from "react";
import { useNavigate } from "react-router-dom";

const PaymentFailure = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-red-100">
      <h1 className="text-3xl font-bold text-red-700 mb-4">
        Payment Failed ❌
      </h1>
      <p className="text-gray-700 mb-6 text-center">
        Unfortunately, your payment could not be processed.<br />
        Please try again or check your payment details.
      </p>
      <button
        onClick={() => navigate("/")}
        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded"
      >
        Go Back to Home
      </button>
    </div>
  );
};

export default PaymentFailure;
