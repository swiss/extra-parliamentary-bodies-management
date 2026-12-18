namespace Bk.APG.CrossCutting.Tests.Builders;

internal static class TestDataDefaults
{
    private static int _counter;

    public static int NextInt() => Interlocked.Increment(ref _counter);

    public static uint NextUInt() => (uint)NextInt();

    public static double NextDouble() => 25.0;

    public static bool NextBool() => false;

    public static Guid NextGuid() => Guid.NewGuid();

    public static string NextString(string prefix = "text") => $"{prefix}-{NextInt()}";

    public static string NextWord() => $"word{NextInt()}";

    public static string NextSentence() => $"Test sentence {NextInt()}.";

    public static string NextText() => $"Test text {NextInt()}";

    public static string NextEmail() => $"user{NextInt()}@example.com";

    public static string NextFirstName() => $"First{NextInt()}";

    public static string NextLastName() => $"Last{NextInt()}";

    public static int BirthYear() => 1980;

    public static string NextCompanyName() => $"Company {NextInt()}";

    public static string NextStreet() => $"Teststrasse {NextInt()}";

    public static string NextZip() => "3000";

    public static string NextCity() => $"Bern {NextInt()}";

    public static string NextPhone() => "+41 44 123 45 67";

    public static string NextUrl() => $"https://example.com/{NextInt()}";

    public static DateTime PastDateTime() => DateTime.UtcNow.AddDays(-30);

    public static DateOnly PastDateOnly() => DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-30));

    public static DateOnly FutureDateOnly() => DateOnly.FromDateTime(DateTime.UtcNow.AddDays(30));
}
