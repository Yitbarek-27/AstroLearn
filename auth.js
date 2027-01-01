// Header buttons, logout and dashboard protection
document.addEventListener("DOMContentLoaded", async function () {
  const inPages = window.location.pathname.includes("/pages/");
  const pages = inPages ? "" : "pages/";
  const home = inPages ? "../index.html" : "index.html";
  const onDashboard = window.location.pathname.includes("dashboard");

  function forgetStudent() {
    ["astroLearnLoggedIn", "astroLearnCurrentUser", "studentName", "astroLearnUser"]
      .forEach(key => localStorage.removeItem(key));
  }

  const { data: { session } } = await db.auth.getSession();

  if (!session) {
    forgetStudent();
    if (onDashboard) window.location.replace("login.html");
    return;
  }

  rememberStudent(session.user);

  document.querySelectorAll(".auth-buttons").forEach(function (box) {
    box.innerHTML =
      '<a href="' + pages + 'dashboard.html" class="login-btn">👤 Dashboard</a>' +
      '<button type="button" class="signup-btn logout-btn">Log Out</button>';

    box.querySelector(".logout-btn").addEventListener("click", async function () {
      await db.auth.signOut();
      forgetStudent();
      window.location.href = home;
    });
  });
});
