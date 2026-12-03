import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import type { Todo } from "./types";
import { initTodos } from "./initTodo";
import WelcomeMessage from "./WelcomeMessage";
import TodoList from "./TodoList";
import { v4 as uuid } from "uuid";
import { twMerge } from "tailwind-merge";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMoon,
  faSun,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export const getTodoNameError = (name: string): string => {
  const trimmedName = name.trim();
  if (trimmedName.length < 2 || trimmedName.length > 32) {
    return "前後の空白を除いて、2文字以上、32文字以内で入力してください";
  }
  return "";
};

const PRIORITY_OPTIONS = [
  { value: 1, label: "低" },
  { value: 2, label: "中" },
  { value: 3, label: "高" },
] as const;

const App = () => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem("todoAppDarkMode") === "true";
  });
  const [userName, setUserName] = useState("寝屋川タヌキ");
  const [todos, setTodos] = useState<Todo[]>(initTodos);
  const [newTodoName, setNewTodoName] = useState("");
  const [newTodoPriority, setNewTodoPriority] = useState(2);
  const [newTodoDeadline, setNewTodoDeadline] = useState<Date | null>(null);
  const [isNameTouched, setIsNameTouched] = useState(false);

  // 画面全体の背景色と文字色を切り替え、設定を保存する
  useEffect(() => {
    localStorage.setItem("todoAppDarkMode", String(isDark));
    if (isDark) {
      document.body.classList.add("bg-slate-900", "text-slate-100");
      document.body.classList.remove("bg-white", "text-slate-900");
    } else {
      document.body.classList.add("bg-white", "text-slate-900");
      document.body.classList.remove("bg-slate-900", "text-slate-100");
    }
  }, [isDark]);

  const uncompletedCount = todos.filter((todo) => !todo.isDone).length;
  const completedCount = todos.length - uncompletedCount;
  const newTodoNameError = getTodoNameError(newTodoName);
  const isNewTodoNameInvalid = newTodoNameError !== "";
  const showNewTodoNameError = isNameTouched && isNewTodoNameInvalid;

  const updateNewTodoName = (e: ChangeEvent<HTMLInputElement>) => {
    setNewTodoName(e.target.value);
    setIsNameTouched(true);
  };

  const updateNewTodoPriority = (e: ChangeEvent<HTMLInputElement>) => {
    setNewTodoPriority(Number(e.target.value));
  };

  const updateDeadline = (e: ChangeEvent<HTMLInputElement>) => {
    const dt = e.target.value;
    setNewTodoDeadline(dt === "" ? null : new Date(dt));
  };

  const addNewTodo = () => {
    if (isNewTodoNameInvalid) {
      setIsNameTouched(true);
      return;
    }

    const newTodo: Todo = {
      id: uuid(),
      name: newTodoName.trim(),
      isDone: false,
      priority: newTodoPriority,
      deadline: newTodoDeadline,
    };
    setTodos((currentTodos) => [...currentTodos, newTodo]);
    setNewTodoName("");
    setNewTodoPriority(2);
    setNewTodoDeadline(null);
    setIsNameTouched(false);
  };

  const updateIsDone = (id: string, value: boolean) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) => {
        if (todo.id === id) {
          return { ...todo, isDone: value };
        } else {
          return todo;
        }
      }),
    );
  };

  const updateTodo = (id: string, newName: string, newDeadline: Date | null) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id
          ? { ...todo, name: newName.trim(), deadline: newDeadline }
          : todo,
      ),
    );
  };

  const removeCompletedTodos = () => {
    setTodos((currentTodos) => currentTodos.filter((todo) => !todo.isDone));
  };

  const remove = (id: string) => {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
  };

  return (
    <div className="mx-4 mt-10 mb-10 max-w-2xl md:mx-auto">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">TodoApp</h1>
        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          aria-label={isDark ? "ライトモードに切り替え" : "ダークモードに切り替え"}
          className={twMerge(
            "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors",
            isDark
              ? "border-slate-600 bg-slate-800 text-amber-300 hover:bg-slate-700"
              : "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
        >
          <FontAwesomeIcon icon={isDark ? faSun : faMoon} />
          <span>{isDark ? "ライト" : "ダーク"}</span>
        </button>
      </div>

      <div className="mb-4">
        <WelcomeMessage
          name={userName}
          uncompletedCount={uncompletedCount}
          updateUserName={setUserName}
          isDark={isDark}
        />
      </div>

      <TodoList
        todos={todos}
        updateIsDone={updateIsDone}
        updateTodo={updateTodo}
        remove={remove}
        isDark={isDark}
      />

      <button
        type="button"
        onClick={removeCompletedTodos}
        disabled={completedCount === 0}
        className={twMerge(
          "mt-4 cursor-pointer rounded-md px-3 py-1 font-medium",
          "bg-rose-500 text-white hover:bg-rose-600",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-rose-500",
        )}
      >
        完了済みのタスクを削除
      </button>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addNewTodo();
        }}
        aria-labelledby="newTodoHeading"
        className={twMerge(
          "mt-4 space-y-2 rounded-md border p-3 drop-shadow transition-colors",
          isDark
            ? "border-slate-700 bg-slate-800 text-slate-100"
            : "border-slate-300 bg-white text-slate-900",
        )}
      >
        <h2 id="newTodoHeading" className="text-lg font-bold">
          新しいタスクの追加
        </h2>

        <div>
          <div className="flex items-center space-x-2">
            <label className="font-bold" htmlFor="newTodoName">
              名前
            </label>
            <input
              id="newTodoName"
              name="todoName"
              type="text"
              required
              value={newTodoName}
              onChange={updateNewTodoName}
              aria-invalid={showNewTodoNameError}
              aria-describedby={
                showNewTodoNameError ? "newTodoNameError" : undefined
              }
              className={twMerge(
                "min-w-0 grow rounded-md border p-2",
                isDark
                  ? "border-slate-600 bg-slate-700 text-slate-100 placeholder-slate-400"
                  : "border-gray-300 bg-white text-slate-900",
                showNewTodoNameError && "border-red-500 outline-red-500",
              )}
              placeholder="2文字以上、32文字以内で入力してください"
            />
          </div>
          {showNewTodoNameError && (
            <div
              id="newTodoNameError"
              aria-live="polite"
              className={twMerge(
                "ml-10 flex items-center space-x-1 text-sm font-medium",
                isDark ? "text-red-400" : "text-red-500",
              )}
            >
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                className="mr-0.5"
              />
              <div>{newTodoNameError}</div>
            </div>
          )}
        </div>

        <fieldset>
          <legend className="mb-1 font-bold">優先度</legend>
          <div className="flex gap-5">
            {PRIORITY_OPTIONS.map(({ value, label }) => (
              <label key={value} className="flex items-center space-x-1">
                <input
                  id={`priority-${value}`}
                  name="priorityGroup"
                  type="radio"
                  value={value}
                  checked={newTodoPriority === value}
                  onChange={updateNewTodoPriority}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-2">
          <label className="font-bold" htmlFor="deadline">
            期限
          </label>
          <input
            type="datetime-local"
            id="deadline"
            name="deadline"
            value={
              newTodoDeadline
                ? dayjs(newTodoDeadline).format("YYYY-MM-DDTHH:mm")
                : ""
            }
            onChange={updateDeadline}
            className={twMerge(
              "max-w-full min-w-0 rounded-md border px-2 py-0.5",
              isDark
                ? "border-slate-600 bg-slate-700 text-slate-100 scheme-dark"
                : "border-gray-300 bg-white text-slate-900",
            )}
          />
        </div>

        <button
          type="submit"
          disabled={isNewTodoNameInvalid}
          className={twMerge(
            "cursor-pointer rounded-md px-3 py-1",
            "bg-indigo-500 font-bold text-white hover:bg-indigo-600",
            "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-indigo-500",
          )}
        >
          追加
        </button>
      </form>
    </div>
  );
};

export default App;