namespace TestProject;

public class UnitTest1
{
    [Fact]
    public void Test1()
    {
        Assert.True(true);
    }

    [Fact]
    public void Test2()
    {
        Assert.Equal(4, 2 + 2);
    }

    [Fact]
    public void Test3_ShouldPass()
    {
        Assert.NotNull("test");
    }
}

public class UnitTest2
{
    [Fact]
    public void AnotherTest()
    {
        Assert.True(1 < 2);
    }
}
