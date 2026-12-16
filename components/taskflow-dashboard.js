"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Circle,
  Clock3,
  Command,
  LayoutDashboard,
  ListTodo,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

const navItems = [
  { id: "all", label: "All tasks", icon: LayoutDashboard },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "upcoming", label: "Upcoming", icon: Clock3 },
  { id: "completed", label: "Completed", icon: CheckCheck },
];

const priorities = ["Low", "Medium", "High"];

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatDueDate(value) {
  const today = localDateString();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (value === today) return "Today";
  if (value === localDateString(tomorrow)) return "Tomorrow";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getDateLabel() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function isOverdue(task) {
  return !task.completed && task.dueDate < localDateString();
}

function ProgressRing({ value }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex h-[82px] w-[82px] shrink-0 items-center justify-center">
      <svg className="-rotate-90" width="82" height="82" viewBox="0 0 82 82" aria-label={`${value}% complete`}>
        <circle cx="41" cy="41" r={radius} fill="none" stroke="#e8ece5" strokeWidth="6" />
        <motion.circle
          cx="41"
          cy="41"
          r={radius}
          fill="none"
          stroke="#d8f07b"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <span className="absolute font-display text-[18px] font-bold text-white">{value}%</span>
    </div>
  );
}

function Sidebar({ activeView, onChangeView, tasks, onCreate }) {
  const todayCount = tasks.filter((task) => task.dueDate === localDateString() && !task.completed).length;
  const upcomingCount = tasks.filter((task) => task.dueDate > localDateString() && !task.completed).length;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand-row mb-11 flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#264f3b] text-[#d8f07b] shadow-sm">
          <Check size={19} strokeWidth={2.8} />
        </div>
        <div className="sidebar-brand-copy leading-tight">
          <div className="font-display text-[16px] font-extrabold tracking-[-0.5px] text-[#202622]">taskflow</div>
          <div className="mt-1 text-[10px] font-medium tracking-[1.3px] text-[#929991]">MAKE ROOM FOR MORE</div>
        </div>
      </div>

      <div className="sidebar-workspace-label mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.35px] text-[#a0a69e]">
        Workspace
      </div>
      <nav className="sidebar-links flex flex-col gap-1" aria-label="Task filters">
        {navItems.map((item) => {
          const Icon = item.icon;
          const count = item.id === "today" ? todayCount : item.id === "upcoming" ? upcomingCount : null;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-left text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#edf2eb] text-[#254f3b]"
                  : "text-[#707970] hover:bg-[#f3f5f1] hover:text-[#29372e]"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="flex-1">{item.label}</span>
              {count > 0 && <span className="text-[11px] font-semibold text-[#8b938a]">{count}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom mt-auto">
        <div className="mb-4 rounded-[14px] border border-[#e9ede5] bg-[#f7f9f4] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#486a4d]">
            <Sparkles size={15} />
            <span className="text-[11px] font-semibold">A little progress adds up</span>
          </div>
          <p className="m-0 text-[11px] leading-[1.65] text-[#7e877e]">
            Keep your focus on what matters today. You&apos;re doing great.
          </p>
        </div>
        <button
          onClick={onCreate}
          className="flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#254f3b] text-[12px] font-semibold text-white transition-colors hover:bg-[#1d422f]"
        >
          <Plus size={16} /> New task
        </button>
      </div>
    </aside>
  );
}

function StatCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    gray: "bg-[#f3f5f1] text-[#667168]",
    green: "bg-[#edf4eb] text-[#4c7654]",
    orange: "bg-[#fbf1e8] text-[#bd8052]",
  };

  return (
    <div className="rounded-[14px] border border-[#e9ece6] bg-white p-[17px]">
      <div className="flex items-start justify-between">
        <div className="text-[11px] font-medium text-[#899188]">{label}</div>
        <div className={`flex h-7 w-7 items-center justify-center rounded-[9px] ${tones[tone]}`}>
          <Icon size={14} />
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <span className="font-display text-[25px] font-bold leading-none tracking-[-1px] text-[#263029]">{value}</span>
        <span className="text-[10px] text-[#a0a69e]">{note}</span>
      </div>
    </div>
  );
}

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const overdue = isOverdue(task);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -12, transition: { duration: 0.16 } }}
      className="task-row group relative flex min-h-[72px] items-center gap-3 border-b border-[#edf0eb] px-4 py-3 last:border-b-0 sm:gap-4"
    >
      <button
        onClick={() => onToggle(task)}
        className={`task-check flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border ${
          task.completed ? "border-[#4f7754] bg-[#4f7754] text-white" : "border-[#cbd3ca] bg-white"
        }`}
        aria-label={task.completed ? "Reopen task" : "Complete task"}
        title={task.completed ? "Reopen task" : "Complete task"}
      >
        {task.completed && <Check size={12} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <button
          onClick={() => onEdit(task)}
          className={`block max-w-full truncate text-left text-[13px] font-medium ${
            task.completed ? "text-[#9ba29a] line-through decoration-[#bbc2b9]" : "text-[#303a32] hover:text-[#254f3b]"
          }`}
        >
          {task.title}
        </button>
        <div className="mt-[7px] flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#929a91]">
          <span className="rounded-[5px] bg-[#f3f5f1] px-[7px] py-[3px] text-[10px] font-medium text-[#788177]">
            {task.category}
          </span>
          <span className={overdue ? "font-medium text-[#c77f52]" : ""}>
            {overdue && <span className="mr-1">Overdue ·</span>}
            {formatDueDate(task.dueDate)}
          </span>
        </div>
      </div>
      <span
        className={`hidden shrink-0 items-center gap-[6px] text-[10px] font-medium sm:flex ${
          task.priority === "High" ? "text-[#c27c59]" : task.priority === "Medium" ? "text-[#ac9552]" : "text-[#849086]"
        }`}
      >
        <span
          className={`h-[6px] w-[6px] rounded-full ${
            task.priority === "High" ? "bg-[#d58c64]" : task.priority === "Medium" ? "bg-[#c6ad63]" : "bg-[#a9b5aa]"
          }`}
        />
        {task.priority}
      </span>
      <div className="relative">
        <button
          className="icon-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={`More options for ${task.title}`}
        >
          <MoreHorizontal size={17} />
        </button>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="absolute right-0 top-9 z-10 w-36 rounded-[10px] border border-[#e8ebe5] bg-white p-1 shadow-[0_8px_24px_rgba(27,39,30,0.12)]"
            >
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="w-full rounded-md px-3 py-2 text-left text-[12px] text-[#465047] hover:bg-[#f4f6f2]"
              >
                Edit task
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(task);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[12px] text-[#bd6e58] hover:bg-[#fcf2ef]"
              >
                <Trash2 size={13} /> Delete
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

function TaskDialog({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState(() => ({
    title: task?.title || "",
    category: task?.category || "Work",
    priority: task?.priority || "Medium",
    dueDate: task?.dueDate || localDateString(),
  }));
  const [error, setError] = useState("");

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Give your task a name to get started.");
      return;
    }
    if (!form.category.trim()) {
      setError("Add a category for this task.");
      return;
    }

    const result = await onSave({ ...form, title: form.title.trim(), category: form.category.trim() });
    if (result?.error) setError(result.error);
  }

  return (
    <motion.div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[440px] rounded-[18px] border border-[#e6e9e3] bg-[#fcfdfa] p-6 shadow-[0_24px_70px_rgba(23,36,26,0.2)]"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#edf4eb] text-[#527858]">
              <Target size={16} />
            </div>
            <h2 id="task-dialog-title" className="m-0 font-display text-[20px] font-bold tracking-[-0.6px] text-[#263029]">
              {task ? "Edit task" : "Create a task"}
            </h2>
            <p className="mb-0 mt-1 text-[12px] text-[#899188]">Make a little space for what matters.</p>
          </div>
          <button onClick={onClose} className="icon-button -mr-2 -mt-2" aria-label="Close dialog">
            <X size={17} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-[11px] font-semibold text-[#5b665c]">
            Task name
            <input
              className="form-control mt-[7px] text-[13px]"
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="What needs to get done?"
              autoFocus
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-[11px] font-semibold text-[#5b665c]">
              Category
              <input
                className="form-control mt-[7px] text-[13px]"
                name="category"
                value={form.category}
                onChange={updateField}
                placeholder="e.g. Work"
              />
            </label>
            <label className="block text-[11px] font-semibold text-[#5b665c]">
              Priority
              <select className="form-control mt-[7px] text-[13px]" name="priority" value={form.priority} onChange={updateField}>
                {priorities.map((priority) => <option key={priority}>{priority}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-[11px] font-semibold text-[#5b665c]">
            Due date
            <input className="form-control mt-[7px] text-[13px]" type="date" name="dueDate" value={form.dueDate} onChange={updateField} />
          </label>
          {error && <p role="alert" className="m-0 text-[12px] text-[#b65e4d]">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-[#edf0eb] pt-4">
            <button type="button" onClick={onClose} className="h-10 rounded-[9px] px-4 text-[12px] font-semibold text-[#778077] hover:bg-[#f1f3ef]">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex h-10 items-center gap-2 rounded-[9px] bg-[#254f3b] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#1d422f] disabled:opacity-60"
            >
              {saving ? "Saving..." : task ? "Save changes" : "Create task"}
              {!saving && <ArrowUpRight size={14} />}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function TaskFlowDashboard() {
  const [tasks, setTasks] = useState([]);
  const [activeView, setActiveView] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [search, setSearch] = useState("");
  const [dialogTask, setDialogTask] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Could not load tasks. Please refresh to try again.");
      setTasks(await response.json());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const overdueTasks = tasks.filter(isOverdue).length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const today = localDateString();
    return tasks
      .filter((task) => {
        if (activeView === "today" && (task.dueDate !== today || task.completed)) return false;
        if (activeView === "upcoming" && (task.dueDate <= today || task.completed)) return false;
        if (activeView === "completed" && !task.completed) return false;
        if (priorityFilter !== "All priorities" && task.priority !== priorityFilter) return false;
        if (search && !task.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((first, second) => {
        if (first.completed !== second.completed) return first.completed ? 1 : -1;
        if (first.dueDate !== second.dueDate) return first.dueDate.localeCompare(second.dueDate);
        return priorities.indexOf(second.priority) - priorities.indexOf(first.priority);
      });
  }, [activeView, priorityFilter, search, tasks]);

  const currentTitle = navItems.find((item) => item.id === activeView)?.label || "All tasks";

  async function sendTaskRequest(url, method, body) {
    const response = await fetch(url, {
      method,
      ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || "Something went wrong. Please try again.");
    }
    return response.status === 204 ? null : response.json();
  }

  async function saveTask(values) {
    setSaving(true);
    try {
      const savedTask = dialogTask
        ? await sendTaskRequest(`/api/tasks/${dialogTask.id}`, "PUT", values)
        : await sendTaskRequest("/api/tasks", "POST", values);
      setTasks((currentTasks) =>
        dialogTask
          ? currentTasks.map((task) => (task.id === savedTask.id ? savedTask : task))
          : [savedTask, ...currentTasks],
      );
      setDialogOpen(false);
      setDialogTask(null);
      setToast(dialogTask ? "Task updated" : "Task created");
      return null;
    } catch (saveError) {
      return { error: saveError.message };
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      const updatedTask = await sendTaskRequest(`/api/tasks/${task.id}`, "PUT", { completed: !task.completed });
      setTasks((currentTasks) => currentTasks.map((item) => item.id === updatedTask.id ? updatedTask : item));
      setToast(updatedTask.completed ? "Nicely done — task complete" : "Task reopened");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(task) {
    try {
      await sendTaskRequest(`/api/tasks/${task.id}`, "DELETE");
      setTasks((currentTasks) => currentTasks.filter((item) => item.id !== task.id));
      setToast("Task deleted");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function openCreateDialog() {
    setDialogTask(null);
    setDialogOpen(true);
  }

  function openEditDialog(task) {
    setDialogTask(task);
    setDialogOpen(true);
  }

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onChangeView={setActiveView} tasks={tasks} onCreate={openCreateDialog} />
      <main className="main-area">
        <header className="topbar">
          <div className="flex items-center gap-2 text-[12px] text-[#919990]">
            <span>Workspace</span>
            <span className="text-[#c3c9c1]">/</span>
            <span className="font-medium text-[#536056]">{currentTitle}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-[8px] border border-[#e5e9e2] bg-white px-2 py-[6px] text-[10px] text-[#969d95] sm:flex">
              <Command size={12} /> <span>K</span>
            </div>
            <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#e6ede3] text-[10px] font-bold text-[#3d6848]">A</div>
          </div>
        </header>

        <div className="content-wrap">
          <section className="mb-[26px] flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#8a9389]">
                <CalendarDays size={13} /> {getDateLabel()}
              </div>
              <h1 className="m-0 font-display text-[30px] font-bold leading-tight tracking-[-1.2px] text-[#263029] sm:text-[34px]">
                {getGreeting()}, Alex<span className="text-[#74905e]">.</span>
              </h1>
              <p className="mb-0 mt-2 text-[13px] text-[#818a80]">Here&apos;s your space to focus and make progress.</p>
            </div>
            <button
              onClick={openCreateDialog}
              className="flex h-[40px] items-center gap-2 rounded-[9px] bg-[#254f3b] px-4 text-[12px] font-semibold text-white shadow-[0_4px_10px_rgba(37,79,59,0.12)] transition-all hover:-translate-y-[1px] hover:bg-[#1d422f]"
            >
              <Plus size={15} /> New task
            </button>
          </section>

          <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Task overview">
            <StatCard label="Total tasks" value={tasks.length} note="in your workspace" icon={ListTodo} tone="gray" />
            <StatCard label="Completed" value={completedTasks} note={`${progress}% of total`} icon={CheckCheck} tone="green" />
            <StatCard label="In progress" value={pendingTasks} note="still on your list" icon={Circle} tone="gray" />
            <StatCard label="Overdue" value={overdueTasks} note={overdueTasks ? "ready for a look" : "all caught up"} icon={Clock3} tone="orange" />
          </section>

          <section className="mb-[26px] flex flex-wrap items-center justify-between gap-5 rounded-[15px] bg-[#254f3b] px-5 py-[18px] text-white sm:px-6">
            <div className="flex items-center gap-4">
              <ProgressRing value={progress} />
              <div>
                <div className="font-display text-[16px] font-bold tracking-[-0.3px]">You&apos;re finding your flow</div>
                <p className="mb-0 mt-1 text-[11px] text-[#d0ddd1]">
                  {completedTasks ? `${completedTasks} task${completedTasks === 1 ? "" : "s"} finished. Keep the momentum going.` : "A clear mind starts with one small step."}
                </p>
              </div>
            </div>
            <div className="mr-1 hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-[#d8f07b] sm:flex">
              <Sparkles size={18} />
            </div>
          </section>

          <section className="overflow-hidden rounded-[15px] border border-[#e8ebe5] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] px-4 py-[15px] sm:px-5">
              <div>
                <h2 className="m-0 font-display text-[16px] font-bold tracking-[-0.4px] text-[#2a342c]">{currentTitle}</h2>
                <p className="mb-0 mt-1 text-[10px] text-[#9aa198]">
                  {visibleTasks.length} {visibleTasks.length === 1 ? "task" : "tasks"} to keep things moving
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex h-[33px] items-center gap-2 rounded-[8px] border border-[#e9ece6] px-[9px]">
                  <Search size={14} className="text-[#9aa198]" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-[110px] border-0 bg-transparent text-[11px] text-[#414b42] outline-none placeholder:text-[#a7ada5] sm:w-[135px]"
                    placeholder="Search tasks"
                    aria-label="Search tasks by title"
                  />
                </label>
                <label className="relative flex h-[33px] items-center gap-1 rounded-[8px] border border-[#e9ece6] px-[9px]">
                  <ArrowDownWideNarrow size={13} className="text-[#8e978e]" />
                  <select
                    value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value)}
                    className="appearance-none border-0 bg-transparent pr-3 text-[10px] text-[#677167] outline-none"
                    aria-label="Filter by priority"
                  >
                    <option>All priorities</option>
                    {priorities.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                  <ChevronDown size={11} className="pointer-events-none absolute right-[7px] text-[#a1a89f]" />
                </label>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-center justify-between border-b border-[#f1dfd9] bg-[#fff9f7] px-5 py-3 text-[12px] text-[#af5f4c]">
                {error}
                <button onClick={() => setError("")} aria-label="Dismiss error"><X size={14} /></button>
              </div>
            )}

            {loading ? (
              <div className="space-y-4 px-5 py-6">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex animate-pulse items-center gap-4">
                    <div className="h-5 w-5 rounded-full bg-[#eef1ec]" />
                    <div className="flex-1">
                      <div className="h-3 w-2/5 rounded bg-[#eef1ec]" />
                      <div className="mt-2 h-2 w-1/4 rounded bg-[#f1f3ef]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : visibleTasks.length ? (
              <div>
                <AnimatePresence initial={false}>
                  {visibleTasks.map((task) => (
                    <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={openEditDialog} onDelete={deleteTask} />
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center px-6 py-14 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#f1f4ef] text-[#728675]">
                  <CheckCheck size={19} />
                </div>
                <div className="font-display text-[14px] font-bold text-[#374239]">Nothing on this list</div>
                <p className="mb-4 mt-1 max-w-[240px] text-[11px] leading-relaxed text-[#919990]">
                  {search ? "Try a different search or clear your filters." : "A little breathing room. Add a task whenever you’re ready."}
                </p>
                {!search && (
                  <button onClick={openCreateDialog} className="flex items-center gap-1 text-[11px] font-semibold text-[#42684a] hover:text-[#254f3b]">
                    <Plus size={13} /> Add a task
                  </button>
                )}
              </motion.div>
            )}
          </section>
          <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#a0a69e]">
            <span>Small steps, steady progress</span>
            <span className="text-[#849b78]">·</span>
            <span>TaskFlow</span>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {dialogOpen && (
          <TaskDialog
            key={dialogTask?.id || "new"}
            task={dialogTask}
            onClose={() => {
              setDialogOpen(false);
              setDialogTask(null);
            }}
            onSave={saveTask}
            saving={saving}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-[10px] bg-[#263f30] px-4 py-3 text-[12px] font-medium text-white shadow-[0_8px_30px_rgba(22,41,28,0.2)]"
          >
            <Check size={14} className="text-[#d8f07b]" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
