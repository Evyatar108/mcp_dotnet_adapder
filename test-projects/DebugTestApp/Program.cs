using System;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Starting debug test program...");
        
        int x = 10;
        int y = 20;
        
        int result = Calculate(x, y);
        
        Console.WriteLine($"Result: {result}");
        
        string message = "Hello from debugger!";
        PrintMessage(message);
        
        Console.WriteLine("Program completed.");
    }
    
    static int Calculate(int a, int b)
    {
        int sum = a + b;
        int product = a * b;
        int difference = b - a;
        
        Console.WriteLine($"Sum: {sum}, Product: {product}, Difference: {difference}");
        
        return sum;
    }
    
    static void PrintMessage(string msg)
    {
        Console.WriteLine($"Message: {msg}");
        Console.WriteLine($"Length: {msg.Length}");
    }
}
