namespace FailingTestProject;

public class FailingTests
{
    [Fact]
    public void Test1_ShouldPass()
    {
        Assert.True(true);
    }

    [Fact]
    public void Test2_ShouldFail_WrongValue()
    {
        Assert.Equal(5, 2 + 2); // Expects 5 but gets 4
    }

    [Fact]
    public void Test3_ShouldFail_AssertFalse()
    {
        Assert.True(false); // Obviously fails
    }

    [Fact]
    public void Test4_ShouldPass()
    {
        Assert.NotNull("test");
    }

    [Fact]
    public void Test5_ShouldFail_StringMismatch()
    {
        Assert.Equal("hello", "world"); // Different strings
    }
}
