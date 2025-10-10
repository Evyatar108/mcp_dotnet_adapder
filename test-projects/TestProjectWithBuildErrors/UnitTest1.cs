namespace TestProjectWithBuildErrors;

public class BuildErrorTests
{
    [Fact]
    public void Test1_CompilationError()
    {
        // Error: undeclared variable
        int result = undeclaredVar + 5;
        Assert.Equal(10, result);
    }

    [Fact]
    public void Test2_TypeMismatch()
    {
        // Error: type mismatch
        string text = 123;
        Assert.NotNull(text);
    }

    [Fact]
    public void Test3_ValidTest()
    {
        // This test is valid but won't run if build fails
        Assert.True(true);
    }
}
