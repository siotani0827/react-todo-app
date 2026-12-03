import type { Todo } from "./types";
import TodoItem from "./TodoItem";

type Props = {
  todos: Todo[];
  updateIsDone: (id: string, value: boolean) => void;
  updateTodo: (id: string, newName: string, newDeadline: Date | null) => void;
  remove: (id: string) => void;
  isDark: boolean;
};

const TodoList = (props: Props) => {
  const todos = props.todos;

  if (todos.length === 0) {
    return (
      <div className={props.isDark ? "text-rose-400" : "text-red-500"}>
        現在、登録されているタスクはありません。
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          updateIsDone={props.updateIsDone}
          updateTodo={props.updateTodo}
          remove={props.remove}
          isDark={props.isDark}
        />
      ))}
    </div>
  );
};

export default TodoList;