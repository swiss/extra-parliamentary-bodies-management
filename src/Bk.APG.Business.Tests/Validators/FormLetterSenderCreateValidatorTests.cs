using Bk.APG.Business.Dtos;
using Bk.APG.Business.Validators;
using Microsoft.AspNetCore.Http;

namespace Bk.APG.Business.Tests.Validators;

[TestFixture]
internal class FormLetterSenderCreateValidatorTests
{
    private FormLetterSenderCreateValidator _validator = null!;

    [SetUp]
    public void SetUp()
    {
        _validator = new FormLetterSenderCreateValidator();
    }

    [Test]
    public void Validate_WithValidDto_ShouldHaveNoErrors()
    {
        var dto = CreateValidDto();

        var result = _validator.Validate(dto);

        Assert.That(result.IsValid, Is.True);
    }

    [Test]
    public void Validate_WithMissingRequiredFields_ShouldHaveErrorsForAllRequiredFields()
    {
        var dto = new FormLetterSenderCreateDto
        {
            Description = string.Empty,
            Surname = string.Empty,
            GivenName = string.Empty,
            StreetGerman = string.Empty,
            CityGerman = string.Empty,
            StreetFrench = string.Empty,
            CityFrench = string.Empty,
            StreetItalian = string.Empty,
            CityItalian = string.Empty,
            StreetRomansh = string.Empty,
            CityRomansh = string.Empty,
            Zip = string.Empty,
            SenderFunctionId = Guid.Empty,
            DepartmentId = Guid.Empty
        };

        var result = _validator.Validate(dto);

        var propertyNames = result.Errors.Select(e => e.PropertyName).Distinct().ToList();
        using (Assert.EnterMultipleScope())
        {
            Assert.That(result.IsValid, Is.False);
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.Description)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.Surname)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.GivenName)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.StreetGerman)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.CityGerman)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.StreetFrench)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.CityFrench)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.StreetItalian)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.CityItalian)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.StreetRomansh)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.CityRomansh)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.Zip)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.SenderFunctionId)));
            Assert.That(propertyNames, Does.Contain(nameof(FormLetterSenderCreateDto.DepartmentId)));
        }
    }

    [Test]
    public void Validate_WithInvalidEmail_ShouldFailEmailValidation()
    {
        var dto = CreateValidDto();
        dto.Email = "not-an-email";

        var result = _validator.Validate(dto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(result.IsValid, Is.False);
            Assert.That(result.Errors.Select(e => e.PropertyName), Does.Contain(nameof(FormLetterSenderCreateDto.Email)));
        }
    }

    [Test]
    public void Validate_WithOptionalContactFieldsExceedingMaxLength_ShouldFail()
    {
        var dto = CreateValidDto();
        dto.Phone = new string('1', 21);
        dto.Website = "https://" + new string('a', 495);

        var result = _validator.Validate(dto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(result.IsValid, Is.False);
            Assert.That(result.Errors.Select(e => e.PropertyName), Does.Contain(nameof(FormLetterSenderCreateDto.Phone)));
            Assert.That(result.Errors.Select(e => e.PropertyName), Does.Contain(nameof(FormLetterSenderCreateDto.Website)));
        }
    }

    [TestCase("sig.png", 1024, true)]
    [TestCase("SIG.JPG", 5 * 1024 * 1024, true)]
    [TestCase("sig.svg", 100, true)]
    [TestCase("sig.pdf", 1024, false)]
    [TestCase("sig.exe", 1024, false)]
    [TestCase("sig.png", (5 * 1024 * 1024) + 1, false)]
    public void Validate_WithSignatureFile_ShouldValidateExtensionAndSize(string fileName, long length, bool expectedValid)
    {
        var dto = CreateValidDto();
        var file = Substitute.For<IFormFile>();
        file.FileName.Returns(fileName);
        file.Length.Returns(length);
        dto.Signature = file;

        var result = _validator.Validate(dto);

        Assert.That(result.IsValid, Is.EqualTo(expectedValid));
    }

    private static FormLetterSenderCreateDto CreateValidDto()
    {
        return new FormLetterSenderCreateDto
        {
            Description = "Generalsekretariat",
            Surname = "Muster",
            GivenName = "Anna",
            SenderFunctionId = Guid.NewGuid(),
            DepartmentId = Guid.NewGuid(),
            OfficeId = Guid.NewGuid(),
            StreetGerman = "Bundesgasse 1",
            CityGerman = "Bern",
            StreetFrench = "Rue Fédérale 1",
            CityFrench = "Berne",
            StreetItalian = "Via Federale 1",
            CityItalian = "Berna",
            StreetRomansh = "Via Federala 1",
            CityRomansh = "Berna",
            Zip = "3003",
            Phone = "+41 58 462 21 11",
            Email = "info@bk.admin.ch",
            Website = "https://www.bk.admin.ch"
        };
    }
}
