const regForm = document.getElementById("Regint-form");
const regResult = document.getElementById("reg-result");
const welcomMess = document.getElementById("welcom-mess");

let localhost = {
  userId: 1,
  username: "Ivan", 
  _pasword: "null",
  is_run: false,
};

async function login(username) {
  const response = await fetch("https://localhost:7107/register", {
    method: "POST", // Метод передачи данных
    headers: {
      "Content-Type": "application/json", // Говорим серверу, что шлем JSON
    },
    // 6. Упаковываем переменные в JSON-строку
    body: JSON.stringify({ formData: username }),
  });
  const data = await response.json();
}
regForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  try {
    const response = await fetch("https://localhost:7107/register", {
      method: "POST", // Метод передачи данных
      headers: {
        "Content-Type": "application/json", // Говорим серверу, что шлем JSON
      },
      body: JSON.stringify({ username: username, password: password }),
    });

    if (!response.ok) {
      throw new Error("Server error");
    }

    const data = await response.json();
    const { userId, name, Password } = data;
    console.log("", userId, name, Password);
    localhost.userId = userId;
    localhost.username = name;
    localhost._password = password;
    localhost.is_run = true;
    console.log("", localhost.username, localhost.userId);
    console.log(data);
    welcomMess.textContent = userId + ", " + name;
  } catch (e) {
    console.error("Error:", e);
    alert(
      "Нет связи !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!",
    );
  }
});
