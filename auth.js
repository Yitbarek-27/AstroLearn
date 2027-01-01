// Header buttons, logout, dashboard protection and progress saving
const KEEP = ["astroLearnLoggedIn", "astroLearnCurrentUser", "studentName", "astroLearnUser"];
const PROGRESS = /^(course\d+(Lesson\d+|Progress|ExamPassed|ExamScore|CertificateID|Name|MissionName)|lesson\d+Complete|exam(Passed|Score)|certificate(ID|Unlocked)|courseName|completionDate|quiz(Passed|Score|Total|Percentage))$/;

function progressKeys() {
  return Object.keys(localStorage).filter(k => PROGRESS.test(k));
}

function clearProgress() {
  progressKeys().forEach(k => localStorage.removeItem(k));
}

async function loadProgress(user) {
  // A different student on this computer must not inherit the last one's progress
  const owner = localStorage.getItem("progressOwner");
  if (owner && owner !== user.id) clearProgress();
  localStorage.setItem("progressOwner", user.id);

  const { data, error } = await db.from("progress").select("data").maybeSingle();
  if (error) return false;
  // Server copy wins, but keep anything only this browser has (for example old progress)
  Object.entries(data ? data.data : {}).forEach(([k, v]) => localStorage.setItem(k, v));
  return true;
}

let lastSaved = "";
async function saveProgress(user) {
  const snapshot = {};
  progressKeys().forEach(k => snapshot[k] = localStorage.getItem(k));
  const text = JSON.stringify(snapshot);
  if (text === lastSaved) return;
  const { error } = await db.from("progress").upsert(
    { user_id: user.id, data: snapshot, updated_at: new Date().toISOString() }
  );
  if (!error) lastSaved = text;
}

document.addEventListener("DOMContentLoaded", async function () {
  const inPages = window.location.pathname.includes("/pages/");
  const pages = inPages ? "" : "pages/";
  const home = inPages ? "../index.html" : "index.html";
  const onDashboard = window.location.pathname.includes("dashboard");

  function forgetStudent() {
    KEEP.forEach(key => localStorage.removeItem(key));
    clearProgress();
    localStorage.removeItem("progressOwner");
  }

  const { data: { session } } = await db.auth.getSession();

  if (!session) {
    // Keep progress: only the Log Out button or a different student clears it
    KEEP.forEach(key => localStorage.removeItem(key));
    if (onDashboard) window.location.replace("login.html");
    return;
  }

  rememberStudent(session.user);

  const before = progressKeys().length;
  const loaded = await loadProgress(session.user);
  // Progress arrived after the page drew itself, so draw the dashboard once more
  if (onDashboard && progressKeys().length !== before) window.location.reload();

  if (loaded) {
    await saveProgress(session.user);
    setInterval(() => saveProgress(session.user), 5000);
    window.addEventListener("pagehide", () => saveProgress(session.user));
  }

  document.querySelectorAll(".auth-buttons").forEach(function (box) {
    box.innerHTML =
      '<a href="' + pages + 'dashboard.html" class="login-btn">👤 Dashboard</a>' +
      '<button type="button" class="signup-btn logout-btn">Log Out</button>';

    box.querySelector(".logout-btn").addEventListener("click", async function () {
      if (loaded) await saveProgress(session.user);
      await db.auth.signOut();
      forgetStudent();
      window.location.href = home;
    });
  });
});
