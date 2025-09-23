"use client";

import TodoItem from "@/app/_components/TodoItem";
import { useQuery } from "@tanstack/react-query";
import { fetchTodos } from "@/api/todos";

export default function TodoComplted() {

  const { 
    data: todos = [],
    isPending: isLoading,
    error
  } = useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
    select: (data) => data.filter((todo) => todo.completed),
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8 text-center">로딩 중...</div>;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="border">
      {todos.length === 0 ? (
        <div className="p-4 text-center">할 일이 없습니다.</div>
      ) : (
        todos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
      )}
    </div>
  );
}
