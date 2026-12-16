import { getTasks, saveTaskList } from "@/lib/tasks";

const priorities = ["Low", "Medium", "High"];

export async function PUT(request, { params }) {
  const { id } = await params;
  let updates;
  try {
    updates = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const tasks = await getTasks();
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    return Response.json({ error: "Task not found." }, { status: 404 });
  }

  const currentTask = tasks[taskIndex];
  const nextTask = { ...currentTask, ...updates, id: currentTask.id };

  if (
    (typeof updates.title !== "undefined" && (typeof updates.title !== "string" || !updates.title.trim())) ||
    (typeof updates.category !== "undefined" && (typeof updates.category !== "string" || !updates.category.trim())) ||
    (typeof updates.priority !== "undefined" && !priorities.includes(updates.priority)) ||
    (typeof updates.dueDate !== "undefined" &&
      (typeof updates.dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(updates.dueDate))) ||
    (typeof updates.completed !== "undefined" && typeof updates.completed !== "boolean")
  ) {
    return Response.json({ error: "One or more task fields are invalid." }, { status: 400 });
  }

  if (typeof updates.title === "string") nextTask.title = updates.title.trim();
  if (typeof updates.category === "string") nextTask.category = updates.category.trim();
  tasks[taskIndex] = nextTask;

  await saveTaskList(tasks);
  return Response.json(nextTask);
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const tasks = await getTasks();
  const remainingTasks = tasks.filter((task) => task.id !== id);

  if (remainingTasks.length === tasks.length) {
    return Response.json({ error: "Task not found." }, { status: 404 });
  }

  await saveTaskList(remainingTasks);
  return new Response(null, { status: 204 });
}
