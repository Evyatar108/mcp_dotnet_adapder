// This file contains intentional errors to test build error reporting

namespace FailingBuildProject;

class Program
{
    static void Main(string[] args)
    {
        // Error 1: Using undeclared variable
        Console.WriteLine(undeclaredVariable);
        
        // Error 2: Wrong method name (doesn't exist)
        DoesNotExist();
        
        // Error 3: Type mismatch
        int number = "this is a string";
        
        // Error 4: Type mismatch in assignment
        string text = 123;
        var y = 10;
        
        // Error 5: Using undefined type
        MyCustomType customObject = new MyCustomType();
    }
    
    // Error 6: Method with no return statement but has return type
    static int GetNumber()
    {
        // Missing return statement
    }
}
