using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting.Tests.Builders;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class SalutationGeneratorServiceTests
{
    private IMasterDataRepository _masterDataRepository = null!;
    private SalutationGeneratorService _service = null!;
    private Guid _femaleGenderId;

    [SetUp]
    public void SetUp()
    {
        _masterDataRepository = Substitute.For<IMasterDataRepository>();
        _service = new SalutationGeneratorService(_masterDataRepository);
        _femaleGenderId = Guid.NewGuid();

        var salutation = new SalutationBuilder()
            .WithGender(_femaleGenderId)
            .WithDescriptionDe("Sehr geehrte Frau")
            .WithDescriptionFr("Madame,")
            .WithDescriptionIt("Gentile Signora,")
            .WithDescriptionRm("Stimaivel Dunna")
            .Build();

        _masterDataRepository.GetSalutations().Returns([salutation]);
    }

    [TestCase(Language.GermanId, null, "Sehr geehrte Frau Muster")]
    [TestCase(Language.GermanId, "   ", "Sehr geehrte Frau Muster")]
    [TestCase(Language.GermanId, "Dr.", "Sehr geehrte Frau Dr. Muster")]
    [TestCase(Language.FrenchId, "Dr.", "Madame,")]
    [TestCase(Language.ItalianId, "Dr.", "Gentile Signora,")]
    [TestCase(Language.RomanshId, "Dr.", "Stimaivel Dunna Muster")]
    public async Task CreateSalutationTextForPerson_WithKnownGenderAndLanguage_ReturnsExpectedSalutation(string languageId, string? title, string expected)
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(languageId), "Muster", title);

        Assert.That(result, Is.EqualTo(expected));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_WithUnknownGender_ReturnsEmptyString()
    {
        var result = await _service.CreateSalutationTextForPerson(Guid.NewGuid(), Guid.Parse(Language.GermanId), "Muster", null);

        Assert.That(result, Is.Empty);
    }

    [Test]
    public async Task CreateSalutationTextForPerson_WithUnknownLanguage_ReturnsEmptyString()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.NewGuid(), "Muster", null);

        Assert.That(result, Is.Empty);
    }
}
