import { useState } from "react";
import type { Todo } from "./types";
import { getTodoNameError } from "./App";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock, faPersonDigging } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";

type Props = {
  todo: Todo;
  updateIsDone: (id: string, value: boolean) => void;
  updateTodo: (id: string, newName: string, newDeadline: Date | null) => void;
  remove: (id: string) => void;
};

const num2star = (n: number): string => "★".repeat(4 - n);

const getStarColor = (priority: number): string => {
  const starCount = 4 - priority;
  if (starCount === 1) return "text-red-500";
  if (starCount === 2) return "text-yellow-500";
  return "text-green-600";
};

const formattedDate = (date: Date) => {
  if (date.getHours() === 0 && date.getMinutes() === 0) {
    return dayjs(date).format("YYYY/MM/DD");
  }
  return dayjs(date).format("YYYY/MM/DD HH:mm");
};

const TodoItem = (props: Props) => {
  const todo = props.todo;
  const [isEditing, setIsEditing] = useState(false);
  const [editingName, setEditingName] = useState(todo.name);
  const [editingDeadline, setEditingDeadline] = useState<Date | null>(
    todo.deadline,
  );

  const nameError = getTodoNameError(editingName);
  const isNameInvalid = nameError !== "";

  const startEditing = () => {
    setEditingName(todo.name);
    setEditingDeadline(todo.deadline);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditingName(todo.name);
    setEditingDeadline(todo.deadline);
    setIsEditing(false);
  };

  const saveEditing = () => {
    if (isNameInvalid) return;
    props.updateTodo(todo.id, editingName, editingDeadline);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="space-y-2 rounded-md border border-indigo-400 bg-white px-4 py-2.5 drop-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={editingName}
            onChange={(e) => setEditingName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEditing();
              if (e.key === "Escape") cancelEditing();
            }}
            aria-label="タスク名を編集"
            autoFocus
            className={twMerge(
              "min-w-0 grow rounded-md border border-gray-300 px-2 py-1 text-base",
              isNameInvalid && "border-red-500 outline-red-500",
            )}
          />
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={saveEditing}
              disabled={isNameInvalid}
              className={twMerge(
                "cursor-pointer rounded-md px-2.5 py-1 text-sm font-bold text-white",
                "bg-indigo-500 hover:bg-indigo-600",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              保存
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              className="cursor-pointer rounded-md bg-slate-200 px-2.5 py-1 text-sm font-bold text-slate-700 hover:bg-slate-300"
            >
              キャンセル
            </button>
          </div>
        </div>
        {isNameInvalid && (
          <div className="text-xs font-medium text-red-500">{nameError}</div>
        )}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label
            htmlFor={`edit-deadline-${todo.id}`}
            className="font-bold text-slate-700"
          >
            期限:
          </label>
          <input
            id={`edit-deadline-${todo.id}`}
            type="datetime-local"
            value={
              editingDeadline
                ? dayjs(editingDeadline).format("YYYY-MM-DDTHH:mm")
                : ""
            }
            onChange={(e) => {
              const dt = e.target.value;
              setEditingDeadline(dt === "" ? null : dayjs(dt).toDate());
            }}
            className="rounded-md border border-gray-300 px-2 py-0.5 text-slate-700"
          />
          {editingDeadline && (
            <button
              type="button"
              onClick={() => setEditingDeadline(null)}
              className="cursor-pointer rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
            >
              期限を解除
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-slate-300 bg-white px-4 py-2 drop-shadow">
      <div
        className={twMerge(
          "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1",
          todo.isDone && "opacity-60",
        )}
      >
        <label className="flex min-w-0 cursor-pointer items-center">
          <input
            type="checkbox"
            checked={todo.isDone}
            onChange={(e) => props.updateIsDone(todo.id, e.target.checked)}
            className="mr-3 shrink-0 cursor-pointer"
          />
          <FontAwesomeIcon
            icon={faPersonDigging}
            className="mr-2 shrink-0 text-slate-500"
          />
          <span className="min-w-0 text-lg font-medium wrap-anywhere text-slate-700">
            {todo.name}
          </span>
        </label>
        <span
          aria-label={`優先度: ${todo.priority}`}
          className={twMerge("tracking-tighter", getStarColor(todo.priority))}
        >
          {num2star(todo.priority)}
        </span>
        {todo.deadline && (
          <span className="flex items-center text-sm text-slate-500">
            <FontAwesomeIcon icon={faClock} className="mr-0.5" />
            {formattedDate(todo.deadline)}
          </span>
        )}
        {todo.isDone && (
          <span className="rounded-full bg-slate-800 px-3 py-0.5 text-xs font-medium text-white">
            完了済み
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`${todo.name}を編集`}
          className="cursor-pointer rounded-md bg-slate-200 px-2 py-1 text-sm font-bold text-slate-700 hover:bg-slate-300"
        >
          編集
        </button>
        <button
          type="button"
          onClick={() => props.remove(todo.id)}
          aria-label={`${todo.name}を削除`}
          className={twMerge(
            "cursor-pointer rounded-md px-2 py-1 text-sm font-bold",
            "bg-rose-300 text-white hover:bg-rose-500",
          )}
        >
          削除
        </button>
      </div>
    </div>
  );
};

export default TodoItem;