import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "data");
const tasksFile = path.join(dataDirectory, "tasks.json");

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createSeedTasks() {
  const now = new Date().toISOString();
  return [
    {
      id: randomUUID(),
      title: "Finish the workshop presentation",
      category: "Work",
      priority: "High",
      dueDate: dateOffset(0),
      completed: false,
      createdAt: now,
    },
    {
      id: randomUUID(),
      title: "Review JavaScript fundamentals",
      category: "Learning",
      priority: "Medium",
      dueDate: dateOffset(1),
      completed: false,
      createdAt: now,
    },
    {
      id: randomUUID(),
      title: "Build the TaskFlow interface",
      category: "Personal",
      priority: "High",
      dueDate: dateOffset(3),
      completed: false,
      createdAt: now,
    },
    {
      id: randomUUID(),
      title: "Prepare the GitHub repository",
      category: "Work",
      priority: "Low",
      dueDate: dateOffset(5),
      completed: false,
      createdAt: now,
    },
    {
      id: randomUUID(),
      title: "Complete the React exercises",
      category: "Learning",
      priority: "Medium",
      dueDate: dateOffset(-1),
      completed: false,
      createdAt: now,
    },
    {
      id: randomUUID(),
      title: "Plan the week ahead",
      category: "Personal",
      priority: "Low",
      dueDate: dateOffset(-2),
      completed: true,
      createdAt: now,
    },
  ];
}

async function saveTasks(tasks) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(tasksFile, `${JSON.stringify(tasks, null, 2)}\n`, "utf8");
}

export async function getTasks() {
  await mkdir(dataDirectory, { recursive: true });

  try {
    const contents = await readFile(tasksFile, "utf8");
    const tasks = JSON.parse(contents);

    if (!Array.isArray(tasks)) {
      throw new Error("Task storage must contain a JSON array.");
    }

    if (tasks.length === 0) {
      const seededTasks = createSeedTasks();
      await saveTasks(seededTasks);
      return seededTasks;
    }

    return tasks;
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }

    const seededTasks = createSeedTasks();
    await saveTasks(seededTasks);
    return seededTasks;
  }
}

export async function saveTaskList(tasks) {
  await saveTasks(tasks);
}
