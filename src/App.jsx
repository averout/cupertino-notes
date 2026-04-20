import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  FileText,
  Moon,
  Pencil,
  Pin,
  Plus,
  Search,
  StickyNote,
  SunMedium,
  Trash2,
  X,
} from "lucide-react";

const lightColors = [
  "bg-[#fffdf7]",
  "bg-[#fff4d6]",
  "bg-[#ffe6ea]",
  "bg-[#e9f2ff]",
  "bg-[#e8f7ee]",
  "bg-[#f2ebff]",
];

const darkColors = [
  "bg-[rgba(24,28,38,0.58)]",
  "bg-[rgba(58,51,36,0.42)]",
  "bg-[rgba(58,39,48,0.42)]",
  "bg-[rgba(36,50,68,0.42)]",
  "bg-[rgba(35,55,45,0.42)]",
  "bg-[rgba(49,39,66,0.42)]",
];

function createNote(data = {}) {
  return {
    id: crypto.randomUUID(),
    title: "",
    text: "",
    color: lightColors[0],
    pinned: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...data,
  };
}

function loadNotes() {
  const saved = localStorage.getItem("cupertino_notes_data");

  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Failed to parse notes:", error);
    }
  }

  return [
    createNote({
      title: "Что доделать",
      text: "Сделать Notes App красивее, добавить README и выложить на GitHub.",
      color: lightColors[1],
      pinned: true,
    }),
    createNote({
      title: "По стилю",
      text: "Чуть теплее цвета, аккуратные тени, стеклянные панели и хороший dark mode.",
      color: lightColors[2],
    }),
    createNote({
      title: "Фишки",
      text: "Search, pin, filters, localStorage, statistics, nice animations.",
      color: lightColors[3],
    }),
  ];
}

export default function CupertinoNotes() {
  const [notes, setNotes] = useState(loadNotes);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("cupertino_notes_theme");
    return saved ? JSON.parse(saved) : false;
  });
  const [draft, setDraft] = useState(createNote());

  useEffect(() => {
    localStorage.setItem("cupertino_notes_data", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("cupertino_notes_theme", JSON.stringify(darkMode));
  }, [darkMode]);

  const palette = darkMode ? darkColors : lightColors;

  const totalNotes = notes.length;
  const pinnedNotes = notes.filter((note) => note.pinned).length;
  const notesWithText = notes.filter((note) => note.title.trim() || note.text.trim()).length;

  const filteredNotes = useMemo(() => {
    let list = [...notes];

    if (filter === "pinned") {
      list = list.filter((note) => note.pinned);
    }

    if (filter === "recent") {
      list = list.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      list = list.filter((note) => {
        const content = `${note.title} ${note.text}`.toLowerCase();
        return content.includes(query);
      });
    }

    return list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, search, filter]);

  const pageClass = darkMode
    ? "min-h-screen bg-[radial-gradient(circle_at_top,#33415c_0%,#171c28_34%,#0b0e14_100%)] text-white"
    : "min-h-screen bg-[radial-gradient(circle_at_top,#fffaf0_0%,#f6f2ea_38%,#ebe7df_100%)] text-slate-900";

  const glassClass = darkMode
    ? "border border-white/10 bg-white/[0.05] text-white shadow-[0_10px_40px_rgba(0,0,0,0.22)] backdrop-blur-2xl"
    : "border border-white/70 bg-white/55 text-slate-900 shadow-[0_10px_30px_rgba(170,150,120,0.16)] backdrop-blur-xl";

  const mutedTextClass = darkMode ? "text-white/55" : "text-[#7a6f63]";
  const inputClass = darkMode
    ? "border border-white/10 bg-white/[0.05] text-white placeholder:text-white/30"
    : "border border-transparent bg-[#f5efe6] text-slate-900 placeholder:text-[#9a8f84]";
  const noteTextClass = darkMode ? "text-white/86" : "text-[#52473d]";
  const noteDateClass = darkMode ? "text-white/52" : "text-[#7a6f63]";
  const roundIconButtonClass = darkMode
    ? "border border-white/10 bg-white/[0.06] text-white/80"
    : "border border-white/80 bg-white/80 text-[#5c5046]";
  const pinnedBadgeClass = darkMode
    ? "border border-white/10 bg-white/[0.07] text-white/70"
    : "bg-white/80 text-[#6f6257]";

  function closeEditor() {
    setEditingId(null);
    setDraft(createNote({ color: palette[0] }));
    setEditorOpen(false);
  }

  function openCreateEditor() {
    setEditingId(null);
    setDraft(createNote({ color: palette[0] }));
    setEditorOpen(true);
  }

  function openEditEditor(note) {
    setEditingId(note.id);
    setDraft(note);
    setEditorOpen(true);
  }

  function saveNote() {
    if (!draft.title.trim() && !draft.text.trim()) return;

    if (editingId) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? {
                ...draft,
                updatedAt: Date.now(),
              }
            : note
        )
      );
    } else {
      setNotes((prev) => [
        {
          ...draft,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        ...prev,
      ]);
    }

    closeEditor();
  }

  function deleteNote(id) {
    setNotes((prev) => prev.filter((note) => note.id !== id));

    if (editingId === id) {
      closeEditor();
    }
  }

  function togglePin(id) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              pinned: !note.pinned,
              updatedAt: Date.now(),
            }
          : note
      )
    );
  }

  function getFilterLabel(value) {
    if (value === "all") return "Все";
    if (value === "pinned") return "Pinned";
    return "Недавние";
  }

  return (
    <div className={pageClass}>
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-24 pt-6">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className={`text-sm ${mutedTextClass}`}>Personal notes space</p>
              <h1 className="text-3xl font-semibold tracking-tight">Cupertino Notes</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95 ${glassClass}`}
              >
                {darkMode ? <SunMedium className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              <div className={`flex h-11 w-11 items-center justify-center rounded-full ${glassClass}`}>
                <StickyNote className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div className={`flex items-center gap-3 rounded-[22px] px-4 py-3 ${glassClass}`}>
            <Search className={`h-4 w-4 ${mutedTextClass}`} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по заметкам"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 grid grid-cols-3 gap-3"
        >
          <MiniStat title="Всего" value={totalNotes} icon={<FileText className="h-4 w-4" />} darkMode={darkMode} />
          <MiniStat title="Pinned" value={pinnedNotes} icon={<Pin className="h-4 w-4" />} darkMode={darkMode} />
          <MiniStat title="С текстом" value={notesWithText} icon={<StickyNote className="h-4 w-4" />} darkMode={darkMode} />
        </motion.div>

        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["all", "pinned", "recent"].map((item) => {
              const active = filter === item;

              return (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
                    active
                      ? darkMode
                        ? "bg-white text-slate-900"
                        : "bg-[#2f241b] text-white"
                      : darkMode
                      ? "border border-white/10 bg-white/[0.06] text-white/70"
                      : "bg-white/70 text-[#6f6257]"
                  }`}
                >
                  {getFilterLabel(item)}
                </button>
              );
            })}
          </div>

          <button
            onClick={openCreateEditor}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
              darkMode
                ? "bg-white text-slate-900 shadow-[0_12px_25px_rgba(0,0,0,0.2)]"
                : "bg-[#2f241b] text-white shadow-[0_12px_25px_rgba(120,90,60,0.22)]"
            }`}
          >
            <Plus className="h-4 w-4" />
            Новая
          </button>
        </div>

        <div className="grid gap-3">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                className={`rounded-[28px] border p-4 backdrop-blur-2xl ${note.color} ${
                  darkMode
                    ? "border-white/10 shadow-[0_14px_36px_rgba(0,0,0,0.20)]"
                    : "border-white/70 shadow-[0_12px_30px_rgba(180,150,120,0.16)]"
                }`}
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-base font-semibold">{note.title || "Без названия"}</h2>

                      {note.pinned && (
                        <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${pinnedBadgeClass}`}>
                          PINNED
                        </span>
                      )}
                    </div>

                    <p className={`mt-1 text-xs ${noteDateClass}`}>
                      {new Date(note.updatedAt).toLocaleDateString("ru-RU", {
                        day: "2-digit",
                        month: "long",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePin(note.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${roundIconButtonClass}`}
                    >
                      <Pin className={`h-4 w-4 ${note.pinned ? "fill-current" : ""}`} />
                    </button>

                    <button
                      onClick={() => openEditEditor(note)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${roundIconButtonClass}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => deleteNote(note.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
                        darkMode
                          ? "border border-white/10 bg-white/[0.06] text-[#ffb4b4]"
                          : "border border-white/80 bg-white/80 text-[#d95c5c]"
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className={`line-clamp-5 whitespace-pre-wrap text-sm leading-6 ${noteTextClass}`}>
                  {note.text || "Пустая заметка"}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredNotes.length === 0 && (
            <div className={`rounded-[28px] p-8 text-center ${glassClass}`}>
              <p className={`text-sm ${mutedTextClass}`}>Ничего не найдено</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end bg-black/25 p-3 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 26, opacity: 0 }}
              className={`mx-auto w-full max-w-md rounded-[30px] p-4 ${glassClass}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <button
                  onClick={closeEditor}
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    darkMode
                      ? "border border-white/10 bg-white/[0.06] text-white/75"
                      : "bg-[#f3ece3] text-[#75695f]"
                  }`}
                >
                  <X className="h-5 w-5" />
                </button>

                <p className={`text-sm font-medium ${mutedTextClass}`}>
                  {editingId ? "Редактирование" : "Новая заметка"}
                </p>

                <button
                  onClick={saveNote}
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    darkMode ? "bg-white text-slate-900" : "bg-[#2f241b] text-white"
                  }`}
                >
                  <Check className="h-5 w-5" />
                </button>
              </div>

              <input
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Заголовок"
                className={`mb-3 w-full rounded-[20px] px-4 py-3 text-lg font-semibold outline-none ${inputClass}`}
              />

              <textarea
                value={draft.text}
                onChange={(e) => setDraft((prev) => ({ ...prev, text: e.target.value }))}
                placeholder="Напиши что-нибудь..."
                rows={8}
                className={`w-full resize-none rounded-[20px] px-4 py-3 text-sm leading-6 outline-none ${inputClass}`}
              />

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {palette.map((color) => (
                    <button
                      key={color}
                      onClick={() => setDraft((prev) => ({ ...prev, color }))}
                      className={`h-10 w-10 rounded-full border transition ${
                        darkMode ? "border-white/10" : "border-white/80"
                      } ${color} ${
                        draft.color === color
                          ? darkMode
                            ? "ring-2 ring-white ring-offset-2 ring-offset-[#111318]"
                            : "ring-2 ring-[#2f241b] ring-offset-2 ring-offset-[#f6f2ea]"
                          : ""
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => setDraft((prev) => ({ ...prev, pinned: !prev.pinned }))}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
                    draft.pinned
                      ? darkMode
                        ? "bg-white text-slate-900"
                        : "bg-[#2f241b] text-white"
                      : darkMode
                      ? "border border-white/10 bg-white/[0.06] text-white/70"
                      : "bg-[#f3ece3] text-[#75695f]"
                  }`}
                >
                  {draft.pinned ? "Pinned" : "Pin note"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniStat({ title, value, icon, darkMode }) {
  return (
    <div
      className={`rounded-[26px] p-4 ${
        darkMode
          ? "border border-white/10 bg-white/[0.06] text-white shadow-[0_10px_30px_rgba(0,0,0,0.22)] backdrop-blur-2xl"
          : "border border-white/70 bg-white/55 text-slate-900 shadow-[0_10px_25px_rgba(170,150,120,0.15)] backdrop-blur-xl"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className={darkMode ? "text-white/50" : "text-[#8b7d70]"}>{icon}</span>
        <p className={`text-xs ${darkMode ? "text-white/45" : "text-[#9a8f84]"}`}>{title}</p>
      </div>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
