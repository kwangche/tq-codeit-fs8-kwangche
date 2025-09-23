"use client";

import TodoItem from "@/app/_components/TodoItem";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchTodos, toggleTodoStatus } from "@/api/todos";

export default function TodoList() {

  const { 
    data: todos = [],
    isPending: isLoading,
    error
  } = useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
  });

  const queryClient = useQueryClient();
  const toggleMutation = useMutation({
    mutationFn: toggleTodoStatus,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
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
        todos.map((todo) => <TodoItem key={todo.id} todo={todo} onToggle={toggleMutation.mutate} />)
      )}
    </div>
  );
}
