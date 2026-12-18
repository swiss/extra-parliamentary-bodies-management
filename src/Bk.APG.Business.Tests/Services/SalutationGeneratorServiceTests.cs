using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;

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

        var salutation = new Salutation
        {
            Id = Guid.NewGuid(),
            Uri = "https://example.com/salutation/female",
            GenderId = _femaleGenderId,
            TextDe = "Frau",
            TextFr = "Madame",
            TextIt = "Signora",
            TextRm = "Dunna",
            DescriptionDe = "Sehr geehrte Frau",
            DescriptionFr = "Madame,",
            DescriptionIt = "Gentile Signora,",
            DescriptionRm = "Stimaivel Dunna",
            IsDeleted = false,
            Sort = 1,
            Created = DateTime.UtcNow,
            Modified = DateTime.UtcNow,
            CreatedBy = "test@example.com",
            ModifiedBy = "test@example.com"
        };

        _masterDataRepository.GetSalutations().Returns([salutation]);
    }

    [Test]
    public async Task CreateSalutationTextForPerson_GermanWithoutTitle_ReturnsSalutationAndSurname()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.GermanId), "Muster", null);

        Assert.That(result, Is.EqualTo("Sehr geehrte Frau Muster"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_GermanWithWhitespaceTitle_OmitsTitle()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.GermanId), "Muster", "   ");

        Assert.That(result, Is.EqualTo("Sehr geehrte Frau Muster"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_GermanWithTitle_IncludesTitleBeforeSurname()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.GermanId), "Muster", "Dr.");

        Assert.That(result, Is.EqualTo("Sehr geehrte Frau Dr. Muster"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_French_ReturnsFrenchDescriptionOnly()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.FrenchId), "Muster", "Dr.");

        Assert.That(result, Is.EqualTo("Madame,"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_Italian_ReturnsItalianDescriptionOnly()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.ItalianId), "Muster", "Dr.");

        Assert.That(result, Is.EqualTo("Gentile Signora,"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_Romansh_ReturnsRomanshDescriptionAndSurname()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.Parse(Language.RomanshId), "Muster", "Dr.");

        Assert.That(result, Is.EqualTo("Stimaivel Dunna Muster"));
    }

    [Test]
    public async Task CreateSalutationTextForPerson_UnknownGender_ReturnsEmptyString()
    {
        var result = await _service.CreateSalutationTextForPerson(Guid.NewGuid(), Guid.Parse(Language.GermanId), "Muster", null);

        Assert.That(result, Is.Empty);
    }

    [Test]
    public async Task CreateSalutationTextForPerson_UnknownLanguage_ReturnsEmptyString()
    {
        var result = await _service.CreateSalutationTextForPerson(_femaleGenderId, Guid.NewGuid(), "Muster", null);

        Assert.That(result, Is.Empty);
    }
}
