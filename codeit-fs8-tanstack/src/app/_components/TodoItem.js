"use client";

import { useRouter } from "next/navigation";

export default function TodoItem({ todo, onToggle = null }) {
  const router = useRouter();

  const handleViewDetail = () => {
    router.push(`/${todo.id}`);
  };

  return (
    <div className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center">
        <input 
          type="checkbox" 
          checked={todo.completed} 
          onChange={() =>
            onToggle({ id: todo.id, currentCompleted: todo.completed })
          }
        />
        <span
          style={{ textDecoration: todo.completed ? "line-through" : "none" }}
        >
          {todo.title}
        </span>
      </div>
      <button
        onClick={handleViewDetail}
        className="px-2 py-1 bg-blue-500 text-white rounded cursor-pointer"
      >
        상세보기
      </button>
    </div>
  );
}
