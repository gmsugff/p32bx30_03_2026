const form = document.querySelector("form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Собираем данные
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const email = document.getElementById("email").value;
  const comment = document.getElementById("comment").value;

  // Формируем объект для отправки
  const formData = {
    name,
    phone,
    email,
    comment,
  };

  try {
    // Отправляем POST-запрос
    const response = await fetch("https://localhost:7107/application", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    // Проверяем, успешен ли ответ
    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    // Парсим ответ (если сервер что-то вернул)
    const result = await response.json();
    console.log("Успешно отправлено:", result);

    // Оповещаем пользователя
    alert("Спасибо! Ваша заявка отправлена.");
    form.reset(); // очищаем форму
  } catch (error) {
    console.error("Ошибка при отправке:", error);
    alert("Произошла ошибка. Попробуйте позже.");
  }
});

// 1. Находим форму калькулятора и блок для вывода результата по их ID
const calcForm = document.getElementById("calc-form");
const calcResult = document.getElementById("calc-result");

const regForm = document.getElementById("Regint-form");
const regResult = document.getElementById("reg-result");
const welcomMess = document.getElementById("welcom-mess");

const historyForm = document.getElementById("history-form");
const historyCalc = document.getElementById("Calc-history");
let localhost = { userId: 1, username: "Ivan", is_run: false };

async function history() {
  userId = localhost.userId;
  const response = await fetch(
    "https://localhost:7107/history/" + localhost.userId,
  );
  const data = await response.json();
  // Если история пустая
  if (data.length === 0) {
    historyList.innerHTML =
      '<li style="color: gray;">Вы еще ничего не считали.</li>';
    return;
  }
  historyCalc.innerHTML = "";
  data.forEach((item) => {
    const li = document.createElement("li");
    li.style.cssText =
      "padding: 10px; background: #e9ecef; margin-bottom: 5px; border-radius: 5px; font-family: monospace; font-size: 16px;";
    li.textContent = `${item.expression} = ${item.result}`;
    historyCalc.appendChild(li);
  });
}

historyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (localhost.is_run) {
    await history();
  } else {
    historyCalc.innerHTML = "error";
  }
});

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
username;
regForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;

  try {
    const response = await fetch("https://localhost:7107/register", {
      method: "POST", // Метод передачи данных
      headers: {
        "Content-Type": "application/json", // Говорим серверу, что шлем JSON
      },
      body: JSON.stringify({ username: username }),
    });

    if (!response.ok) {
      throw new Error("Server error");
    }

    const data = await response.json();
    const { userId, name } = data;
    console.log("", userId, name);
    localhost.userId = userId;
    localhost.username = name;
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
const gui = document.querySelector(".end-btn");
const nme = document.querySelector(".username");

gui.addEventListener("click", async (e) => {
  const username = (document.getElementById("username").value = "");
  e.preventDefault();
  localhost.is_run = false;
  localhost.userId = null;
  localhost.username = null;
  welcomMess.textContent = "";
});

// 2. Вешаем слушатель события на отправку формы (submit)
calcForm.addEventListener("submit", async (e) => {
  // 3. Останавливаем стандартную отправку формы (чтобы страница не перезагрузилась)
  e.preventDefault();

  // 4. Получаем значения из полей. parseFloat превращает текст в числа с плавающей точкой
  const num1 = parseFloat(document.getElementById("num1").value);
  const num2 = parseFloat(document.getElementById("num2").value);
  const operation = document.getElementById("operation").value;
  if (localhost.userId == null) {
    console.log("error");
    calcResult.textContent = `Error:I need an entrance `;
  }
  try {
    // 5. Отправляем запрос на C# сервер по новому адресу /calculate
    const response = await fetch("https://localhost:7107/calculate", {
      method: "POST", // Метод передачи данных
      headers: {
        "Content-Type": "application/json", // Говорим серверу, что шлем JSON
      },
      // 6. Упаковываем переменные в JSON-строку
      body: JSON.stringify({
        num1: num1,
        num2: num2,
        operation: operation,
        UserId: localhost.userId,
      }),
    });
    console.log(localhost.userId);
    // 7. Если сервер ответил ошибкой (например, статус 400 Bad Request при делении на ноль)
    if (!response.ok) {
      // Читаем текст ошибки, который прислал C#
      const errorText = await response.text();
      throw new Error(errorText); // Выбрасываем ошибку, чтобы сработал блок catch
    }

    // 8. Если всё ок, парсим JSON-ответ от сервера (там будет { result: число })
    const data = await response.json();
    console.log(data);
    // 9. Выводим результат в HTML, красим текст в синий
    calcResult.textContent = `Результат: ${data.result}`;
    calcResult.style.color = "#007bff";
  } catch (error) {
    // 10. Если произошла ошибка (сервер выключен или деление на ноль)
    console.error("Ошибка калькулятора:", error);
    calcResult.textContent = `Error: ${error.message}`;
    calcResult.style.color = "red"; // Красим в красный
  }
});
