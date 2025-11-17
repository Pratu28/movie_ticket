import React, { useState } from "react";
import axios from "axios";

function AiReviewChat() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");

  const handleAsk = async () => {
    try {
      const res = await axios.post("http://localhost:8000/ai/review/", { query });
      setResponse(res.data.summary);
    } catch (err) {
      setResponse("⚠️ Error fetching review summary");
    }
  };

  return (
    <div className="p-6 bg-gray-100 rounded-xl shadow-md w-[500px] mx-auto mt-10">
      <h2 className="text-xl font-semibold mb-3">🎬 Ask AI about a Movie</h2>
      <input
        type="text"
        className="border p-2 w-full rounded mb-3"
        placeholder="e.g. Tell me about Inception"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button
        onClick={handleAsk}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Ask AI
      </button>

      {response && (
        <div className="mt-4 p-3 bg-white rounded shadow-inner">
          <p>{response}</p>
        </div>
      )}
    </div>
  );
}

export default AiReviewChat;
