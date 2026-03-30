
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.VisualBasic;
using System.Linq.Expressions;


SQLitePCL.Batteries.Init();
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddCors();
builder.Services.AddCors(); // Добавляем поддержку CORS (чтобы JS с другого порта мог делать запросы)
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=app.db"));

string Usname = "";
var app = builder.Build();

// Настраиваем CORS: разрешаем любые адреса, методы и заголовки
app.UseCors(policy => policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// Стандартный маршрут для проверки
app.MapGet("/", () => "Hello World!");



app.MapPost("/register", async (User req, AppDbContext db) =>
{
    var user = await db.Users.FirstOrDefaultAsync(u => u.UserName == req.UserName && u.Password == req.Password);
    if (user == null)
    {
        user = new User { UserName = req.UserName, Password = req.Password};
        db.Users.Add(user);
        await db.SaveChangesAsync();
    }


    return Results.Ok(new { userId = user.Id, name = user.UserName, password = user.Password });

});



app.MapGet("/history/{userId:int}", async (int userId, AppDbContext db) =>
{
    var history = await db.Histories
                        .Where(h => h.UserId == userId)
                        .OrderByDescending(h => h.Id)
                        .ToListAsync();


    return Results.Ok(new {history});
});


app.MapPost("/application", async (HttpRequest request, ILogger<Program> logger) =>
{
var data = await request.ReadFromJsonAsync<object>();
logger.LogInformation("Получена заявка: {Data}", data);
var logLine = System.Text.Json.JsonSerializer.Serialize(new
{
Data = data,
Timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss:fffZ") + Environment.NewLine
});

await System.IO.File.AppendAllTextAsync("application.log", logLine);

return Results.Created("/application", new { success = true, message = "Заявка принята", data = data });
}
);
app.MapPost("/reg", async (HttpRequest request, ILogger<Program> logger) =>
{
    var data = await request.ReadFromJsonAsync<object>();
    logger.LogInformation("Получена заявка: {Data}", data);
    

    

    return Results.Created("/application", new { success = true, message = "Заявка принята", data = data });
}
);

// ======== НОВЫЙ МАРШРУТ: КАЛЬКУЛЯТОР ========
// Создаем endpoint /calculate, который ждет POST-запрос с объектом CalcRequest

app.MapPost("/calculate", async (CalcRequest req, AppDbContext db) =>
{
    

    // Переменная для хранения итогового результата
    double result = 0;
// Проверяем, какой знак операции нам прислал фронтенд
switch (req.Operation)
{


case "+":
result = req.Num1 + req.Num2;
break;
case "-":
result = req.Num1 - req.Num2;
break;
case "*":
result = req.Num1 * req.Num2;
break;
case "/":
// Защита от деления на ноль
if (req.Num2 == 0)
{
// Возвращаем статус 400 (Bad Request) и текст ошибки
return Results.BadRequest("Ошибка: Деление на ноль невозможно!");
}
result = req.Num1 / req.Num2;
break;
case "?=":
        result = Convert.ToDouble(req.Num1 == req.Num2);
break;
case "%":
     result = req.Num1 % req.Num2;
     break;
default:
return Results.BadRequest("Ошибка: Неизвестная операция");

}
   
// Возвращаем статус 200 (OK) и JSON с результатом: { "result": 15.5 }


      
        
        if (Usname != "")
        {
        Results.Ok(new { result = 3 });
        if (req == null)
            {
                req = new CalcRequest { Num1 = req.Num1, Num2 = req.Num2, Operation = req.Operation,UserId = req.UserId};
                await db.SaveChangesAsync();
            Console.WriteLine(req.UserId);
            if (req.UserId == null)
            {
                return Results.Ok( req.UserId);
            }
            }
        Results.Ok(new { result = 4 });

        
        }
    try
    {
        var history = new CalcHistory {
            UserId =req.UserId,
            Expression = $"{req.Num1} {req.Operation} {req.Num2}",
            Result = result

            
    
    };

    db.Histories.Add(history);
    await db.SaveChangesAsync();
    }
    catch
    {
        return Results.Ok("404");
    }
    

    return Results.Ok(new { result = result, userId = req.UserId });

});





// Запуск сервера
app.Run();

// ==========================================
// Модель данных (Класс) для калькулятора
// ==========================================
// C# автоматически сопоставит JSON от JS с этими свойствами.
// Свойства обязательно должны быть с большой буквы (C# сам поймет, если в JS были с маленькой).
public class CalcRequest
{
    public double Num1 { get; set; }      // Первое число
    public double Num2 { get; set; }      // Второе число
    public string Operation { get; set; } // Операция (+, -, *, /)
    public int UserId { get; set; }
}

class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User>Users { get; set; }
    public DbSet<CalcHistory>Histories { get; set; }




}
class User 

{
    public int Id { get; set; }
    public string UserName { get; set; }
    public string Password { get; set; }
    public string? Email { get; set; }
    public string? Avatar { get; set; }

}
class CalcHistory
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Expression { get; set; }
    public double Result   { get; set; }
}



