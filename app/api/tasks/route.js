import { getTasks, saveTaskList } from "@/lib/tasks";

const priorities = ["Low", "Medium", "High"];

function isValidTask(task) {
  return (
    typeof task.title === "string" &&
    task.title.trim().length > 0 &&
    typeof task.category === "string" &&
    task.category.trim().length > 0 &&
    priorities.includes(task.priority) &&
    typeof task.dueDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
  );
}

export async function GET() {
  const tasks = await getTasks();
  return Response.json(tasks);
}

export async function POST(request) {
  let task;
  try {
    task = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isValidTask(task)) {
    return Response.json({ error: "Please provide a title, category, priority, and due date." }, { status: 400 });
  }

  const tasks = await getTasks();
  const newTask = {
    id: crypto.randomUUID(),
    title: task.title.trim(),
    category: task.category.trim(),
    priority: task.priority,
    dueDate: task.dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  await saveTaskList([newTask, ...tasks]);
  return Response.json(newTask, { status: 201 });
}
