const BASE = "http://localhost:3000";
const res = await fetch(BASE + "/api/admin/courses?email=braydenimbambi200@gmail.com");
const text = await res.text();
console.log("status:", res.status);
console.log(text.slice(0, 600));