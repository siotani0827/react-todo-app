import { useState } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  name: string;
  uncompletedCount: number;
  updateUserName: (newName: string) => void;
  isDark: boolean;
};

const WelcomeMessage = (props: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingName, setEditingName] = useState(props.name);

  const startEditing = () => {
    setEditingName(props.name);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditingName(props.name);
    setIsEditing(false);
  };

  const saveEditing = () => {
    const trimmedName = editingName.trim();
    if (trimmedName.length > 0) {
      props.updateUserName(trimmedName);
    } else {
      setEditingName(props.name);
    }
    setIsEditing(false);
  };

  return (
    <div className={props.isDark ? "text-sky-400" : "text-blue-700"}>
      <span>こんにちは、</span>
      {isEditing ? (
        <input
          type="text"
          value={editingName}
          onChange={(e) => setEditingName(e.target.value)}
          onBlur={saveEditing}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveEditing();
            if (e.key === "Escape") cancelEditing();
          }}
          aria-label="ユーザー名を編集"
          autoFocus
          className={twMerge(
            "mx-0.5 w-36 rounded border px-1.5 py-0.5 text-sm outline-blue-500",
            props.isDark
              ? "border-sky-500 bg-slate-800 text-slate-100"
              : "border-blue-400 bg-white text-slate-800",
          )}
        />
      ) : (
        <button
          type="button"
          onClick={startEditing}
          title="クリックして名前を変更"
          className={twMerge(
            "cursor-pointer rounded px-0.5 hover:underline hover:decoration-dashed",
            props.isDark ? "hover:bg-slate-800" : "hover:bg-blue-50",
          )}
        >
          {props.name}
        </button>
      )}
      <span>さん。現在の未完了タスクは{props.uncompletedCount}個です。</span>
    </div>
  );
};

export default WelcomeMessage;