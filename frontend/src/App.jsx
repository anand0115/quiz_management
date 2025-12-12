import React, { useState } from "react";
import Login from "./components/Login";
import AdminPanel from "./components/AdminPanel";
import QuizList from "./components/QuizList";

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

  if (!user) return <Login setUser={setUser} />;

  return (
    <div>
      <h1>Welcome, {user.email}</h1>
      {user.role === "admin" ? <AdminPanel /> : <QuizList />}
    </div>
  );
}
