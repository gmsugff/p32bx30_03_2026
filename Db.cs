using Microsoft.Data.Sqlite;
using System.Data.SQLite;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace Новый_курс_25._02_2026
{
    public class Db
    {
        private SqliteConnection _connection = new SqliteConnection("Data Source=usersdata.db");
        private double _a {  get; set; }
        private double _b { get; set; }
        private string _oper { get; set; }
        private double _sum { get; set; }
        public void add(double a, double b, string oper, double sum)
        { 
            _a = a;
            _b = b;
            _oper = oper;
            _sum = sum;
        }
        
        

        private void start_db()
        {
            try
            {
            _connection.Open();

            SqliteCommand command = new SqliteCommand();
            command.Connection = _connection;
            command.CommandText = "CREATE TABLE Users(_id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT UNIQUE, A REAL NOT NUL, Oper TEXT NOT NULL, B REAL NOT NULL, Sum REAL NOT NUL)";
            command.ExecuteNonQuery();

            Console.WriteLine("Таблица Users создана");
            Get_Data("1");
            }
            catch (Exception ex)
            {
                
                Get_Data(ex.Message);
                end_db();
                return;
            }
            end_db();

        }

        private void Get_Data(string us)
        {
            SqliteCommand command = new SqliteCommand();
            switch (us) 
            {
                case "1":
                    
                    command.CommandText = "SELECT * FROM Users WHERE Id <= 5 AND Id => 0";
                    command.ExecuteNonQuery();
                    break;
                default:
                    Results.BadRequest($"Server: {us}");
                    return;


            }

        }

        private void end_db() 
        {
            _connection.Close();
        
        }



      

    }
}
