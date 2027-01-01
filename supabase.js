// Supabase connection (publishable key only, never the secret key)
const db = window.supabase.createClient(
  "https://iigjwqogmaprbidxmjdx.supabase.co",
  "sb_publishable__qCED_3xR613z_B2W2O8UQ_mLW9tSJu"
);

function showMessage(id, text, ok) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.style.color = ok ? "#4ade80" : "#ff6b6b";
}

function rememberStudent(user) {
  localStorage.removeItem("astroLearnUser"); // old copy held the password
  localStorage.setItem("astroLearnLoggedIn", "true");
  localStorage.setItem("astroLearnCurrentUser", user.email);
  localStorage.setItem("studentName", user.user_metadata.name || "");
}
