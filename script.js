const toggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");

toggle.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Close" : "Menu";
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
  });
});

// Light-Dark Theme Logic
const themeSwitch = document.getElementById("theme-switch");
const icon = themeSwitch.querySelector("i");

function toggleTheme() {
  document.body.classList.toggle("dark-theme");
  icon.classList.toggle("fa-moon");
  icon.classList.toggle("fa-sun");
}

if (localStorage.getItem("theme") === "dark") {
  toggleTheme();
}

themeSwitch.addEventListener("click", () => {
  toggleTheme();
  const isDark = document.body.classList.contains("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});
