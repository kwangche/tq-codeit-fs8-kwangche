"use client";

import TodoItem from "@/app/_components/TodoItem";
import { fetchTodos, toggleTodoStatus, toggleTodoLike } from "@/api/todos";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function TodoList() {
  const {
    data: todos,
    isPending,
    error,
  } = useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
    meta: {
      name: "todos 홈",
    },
  });

  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: toggleTodoStatus,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const toggleLikeMutation = useMutation({
    mutationFn: toggleTodoLike,
    onMutate: async (newTodo) => {
      // 현재 ['todos']라는 쿼리키 이름으로 네트워크 요청 중인 것이 있다면 멈추라는 뜻
      // 그렇게 해야, 낙관적 업데이트에 사용할 기존 데이터를 덮어쓰지 않겠죠.
      // query key에 해당되는 캐시데이터를 지우라는 말이 아니에요!
      await queryClient.cancelQueries({ queryKey: ['todos'] })

      // 백업용 데이터로 사용하기 위해 현재 상태의 getQueryData!
      const previousTodos = queryClient.getQueryData(['todos'])

      // onMutate의 인자로 넘어오는 데이터를 이용하여 낙관적 업데이트를 실행해요.
      queryClient.setQueryData(["todos"], (old) =>
        old.map((todo) =>
          todo.id === newTodo.id ? { ...todo, liked: !todo.liked } : todo,
        ),
      );

      // 혹시나 발생할지 모르는 오류 상황을 대비하여 백업 데이터를 리턴해요.
      // 이 데이터는 onError 처리에서 사용할 예정이에요.
      return { previousTodos }
    },
    onError: (err, newTodo, context) => {
      // 원복 가능!
      queryClient.setQueryData(['todos'], context.previousTodos)
    },
    onSettled: () => {
      // "성공이든 실패든 최신화 시켜라"는 뜻!
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  if (isPending)
    return (
      <div className="container mx-auto px-4 py-8 text-center">로딩 중...</div>
    );

  if (error)
    return (
      <div className="container mx-auto px-4 py-8 text-center text-red-500">
        {error.message}
      </div>
    );
  return (
    <div className="border">
      {todos.length === 0 ? (
        <div className="p-4 text-center">할 일이 없습니다.</div>
      ) : (
        todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleMutation.mutate}
            onLikeToggle={toggleLikeMutation.mutate}
          />
        ))
      )}
    </div>
  );
}
