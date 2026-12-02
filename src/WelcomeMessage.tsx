import { useState } from "react";

type Props = {
  name: string;
  uncompletedCount: number;
  updateUserName: (newName: string) => void;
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
      // 空欄のまま確定しようとした場合は元の名前に戻す
      setEditingName(props.name);
    }
    setIsEditing(false);
  };

  return (
    <div className="text-blue-700">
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
          className="mx-0.5 w-36 rounded border border-blue-400 bg-white px-1.5 py-0.5 text-sm text-slate-800 outline-blue-500"
        />
      ) : (
        <button
          type="button"
          onClick={startEditing}
          title="クリックして名前を変更"
          className="cursor-pointer rounded px-0.5 hover:bg-blue-50 hover:underline hover:decoration-dashed"
        >
          {props.name}
        </button>
      )}
      <span>さん。現在の未完了タスクは{props.uncompletedCount}個です。</span>
    </div>
  );
};

export default WelcomeMessage;