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
  isDark: boolean;
};

const getStarColor = (priority: number, isDark: boolean): string => {
  if (priority === 1) return isDark ? "text-green-400" : "text-green-600";
  if (priority === 2) return isDark ? "text-yellow-300" : "text-yellow-500";
  return isDark ? "text-red-400" : "text-red-500";
};

const getPriorityLabel = (priority: number): string => {
  if (priority === 1) return "低";
  if (priority === 2) return "中";
  return "高";
};

const formattedDate = (date: Date) => {
  if (date.getHours() === 0 && date.getMinutes() === 0) {
    return dayjs(date).format("YYYY/MM/DD");
  }
  return dayjs(date).format("YYYY/MM/DD HH:mm");
};

const TodoItem = (props: Props) => {
  const todo = props.todo;
  const { isDark } = props;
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
      <div
        className={twMerge(
          "space-y-2 rounded-md border px-4 py-2.5 drop-shadow transition-colors",
          isDark
            ? "border-indigo-400 bg-neutral-900 text-white"
            : "border-indigo-400 bg-white text-slate-900",
        )}
      >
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
              "min-w-0 grow rounded-md border px-2 py-1 text-base",
              isDark
                ? "border-neutral-600 bg-neutral-800 text-white"
                : "border-gray-300 bg-white text-slate-900",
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
              className={twMerge(
                "cursor-pointer rounded-md px-2.5 py-1 text-sm font-bold",
                isDark
                  ? "bg-neutral-700 text-neutral-100 hover:bg-neutral-600"
                  : "bg-slate-200 text-slate-700 hover:bg-slate-300",
              )}
            >
              キャンセル
            </button>
          </div>
        </div>
        {isNameInvalid && (
          <div
            className={twMerge(
              "text-xs font-medium",
              isDark ? "text-red-400" : "text-red-500",
            )}
          >
            {nameError}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label
            htmlFor={`edit-deadline-${todo.id}`}
            className={twMerge(
              "font-bold",
              isDark ? "text-neutral-200" : "text-slate-700",
            )}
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
            className={twMerge(
              "rounded-md border px-2 py-0.5",
              isDark
                ? "border-neutral-600 bg-neutral-800 text-white scheme-dark"
                : "border-gray-300 bg-white text-slate-700",
            )}
          />
          {editingDeadline && (
            <button
              type="button"
              onClick={() => setEditingDeadline(null)}
              className={twMerge(
                "cursor-pointer rounded px-2 py-0.5 text-xs font-medium",
                isDark
                  ? "bg-neutral-700 text-neutral-200 hover:bg-neutral-600"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              期限を解除
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={twMerge(
        "flex items-center justify-between gap-3 rounded-md border px-4 py-2 drop-shadow transition-colors",
        isDark
          ? "border-neutral-600 bg-neutral-900 text-white"
          : "border-slate-300 bg-white text-slate-900",
      )}
    >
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
            className="mr-3 shrink-0 cursor-pointer accent-indigo-500"
          />
          <FontAwesomeIcon
            icon={faPersonDigging}
            className={twMerge(
              "mr-2 shrink-0",
              isDark ? "text-neutral-300" : "text-slate-500",
            )}
          />
          <span
            className={twMerge(
              "min-w-0 text-lg font-medium wrap-anywhere",
              isDark ? "text-white" : "text-slate-700",
            )}
          >
            {todo.name}
          </span>
        </label>
        <span
          aria-label={`優先度: ${getPriorityLabel(todo.priority)}`}
          className={getStarColor(todo.priority, isDark)}
        >
          ★
        </span>
        {todo.deadline && (
          <span
            className={twMerge(
              "flex items-center text-sm",
              isDark ? "text-neutral-300" : "text-slate-500",
            )}
          >
            <FontAwesomeIcon icon={faClock} className="mr-0.5" />
            {formattedDate(todo.deadline)}
          </span>
        )}
        {todo.isDone && (
          <span
            className={twMerge(
              "rounded-full px-3 py-0.5 text-xs font-medium",
              isDark
                ? "bg-white text-neutral-900"
                : "bg-slate-800 text-white",
            )}
          >
            完了済み
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`${todo.name}を編集`}
          className={twMerge(
            "cursor-pointer rounded-md px-2 py-1 text-sm font-bold",
            isDark
              ? "bg-neutral-700 text-white hover:bg-neutral-600"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300",
          )}
        >
          編集
        </button>
        <button
          type="button"
          onClick={() => props.remove(todo.id)}
          aria-label={`${todo.name}を削除`}
          className={twMerge(
            "cursor-pointer rounded-md px-2 py-1 text-sm font-bold",
            isDark
              ? "bg-rose-600 text-white hover:bg-rose-500"
              : "bg-rose-300 text-white hover:bg-rose-500",
          )}
        >
          削除
        </button>
      </div>
    </div>
  );
};

export default TodoItem;