using CoverageTestLib;

namespace CoverageTestProject;

[TestClass]
public class CalculatorTests
{
    private Calculator _calculator = null!;

    [TestInitialize]
    public void Setup()
    {
        _calculator = new Calculator();
    }

    [TestMethod]
    public void Add_TwoNumbers_ReturnsSum()
    {
        // Arrange & Act
        var result = _calculator.Add(5, 3);

        // Assert
        Assert.AreEqual(8, result);
    }

    [TestMethod]
    public void Subtract_TwoNumbers_ReturnsDifference()
    {
        // Arrange & Act
        var result = _calculator.Subtract(10, 4);

        // Assert
        Assert.AreEqual(6, result);
    }

    [TestMethod]
    public void Multiply_WithNonZeroNumbers_ReturnsProduct()
    {
        // Arrange & Act
        var result = _calculator.Multiply(4, 5);

        // Assert
        Assert.AreEqual(20, result);
    }

    // NOTE: Not testing the zero case in Multiply - intentional coverage gap

    [TestMethod]
    public void Divide_ValidNumbers_ReturnsQuotient()
    {
        // Arrange & Act
        var result = _calculator.Divide(10, 2);

        // Assert
        Assert.AreEqual(5, result);
    }

    // NOTE: Not testing DivideByZeroException - intentional coverage gap

    [TestMethod]
    public void IsEven_EvenNumber_ReturnsTrue()
    {
        // Arrange & Act
        var result = _calculator.IsEven(4);

        // Assert
        Assert.IsTrue(result);
    }

    [TestMethod]
    public void IsEven_OddNumber_ReturnsFalse()
    {
        // Arrange & Act
        var result = _calculator.IsEven(5);

        // Assert
        Assert.IsFalse(result);
    }

    // NOTE: Power method is completely untested - intentional coverage gap
    // NOTE: Factorial method is completely untested - intentional coverage gap
}