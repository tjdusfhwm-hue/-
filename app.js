"use strict";

const storageKey = "assignment-glance-v1";
const form = document.querySelector("#task-form");
const nameField = document.querySelector("#task-name");
const dateField = document.querySelector("#due-date");
const message = document.querySelector("#message");
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
let tasks = [];
let storageReadable = true;

function announce(text, error = false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved) || !saved.every(task =>
      task && typeof task.name === "string" &&
      datePattern.test(task.due) && typeof task.done === "boolean"
    )) {
      throw new Error("Invalid stored tasks");
    }
    tasks = saved;
  } catch {
    storageReadable = false;
    announce("저장된 과제를 읽을 수 없습니다. 브라우저 저장 설정을 확인해 주세요.", true);
  }
}

function saveTasks(nextTasks) {
  try {
    if (!storageReadable) throw new Error("Storage could not be read");
    localStorage.setItem(storageKey, JSON.stringify(nextTasks));
  } catch {
    announce("과제를 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.", true);
    return false;
  }
  tasks = nextTasks;
  render();
  return true;
}

function toggleTask(task) {
  const nextTasks = tasks.map(current =>
    current === task ? { ...current, done: !task.done } : current
  );
  if (saveTasks(nextTasks)) {
    announce(task.done ? "할 과제로 되돌렸습니다." : "과제를 완료했습니다.");
    document.querySelector(task.done ? "#pending-title" : "#done-title").focus();
  }
}

function taskRow(task) {
  const item = document.createElement("li");
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = task.name;
  const date = document.createElement("time");
  date.dateTime = task.due;
  date.textContent = task.due;
  details.append(name, date);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = task.done ? "완료 취소" : "완료";
  button.setAttribute("aria-label", task.name + " " + button.textContent);
  button.addEventListener("click", () => toggleTask(task));
  item.append(details, button);
  return item;
}

function renderList(id, list) {
  document.getElementById(id + "-count").textContent = list.length;
  document.getElementById(id + "-empty").hidden = list.length > 0;
  document.getElementById(id + "-list").replaceChildren(...list.map(taskRow));
}

function render() {
  const pending = tasks.filter(task => !task.done);
  pending.sort((first, second) => first.due.localeCompare(second.due));
  renderList("pending", pending);
  renderList("done", tasks.filter(task => task.done));
}

function rejectInput(field, explanation) {
  field.setAttribute("aria-invalid", "true");
  announce(explanation, true);
  field.focus();
}

for (const field of [nameField, dateField]) {
  field.addEventListener("input", () => field.removeAttribute("aria-invalid"));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameField.value.trim();
  const due = dateField.value;
  if (!name || name.length > 100) {
    rejectInput(nameField, "과제명을 1~100자로 입력해 주세요.");
    return;
  }
  if (!datePattern.test(due) || !dateField.validity.valid) {
    rejectInput(dateField, "유효한 마감일을 선택해 주세요.");
    return;
  }
  if (saveTasks([...tasks, { name, due, done: false }])) {
    form.reset();
    nameField.focus();
    announce("과제를 등록했습니다.");
  }
});

readTasks();
render();
