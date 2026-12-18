using System.IO.Compression;
using Bk.APG.Business.Dtos;
using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting.Tests.Builders;
using Microsoft.Extensions.Logging.Abstractions;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class FormLetterServiceTests
{
    private Swiss.FCh.DocumentService.Client.IDocumentService _externalDocumentService = null!;
    private ITermOfOfficeDateService _termOfOfficeDateService = null!;
    private IDocumentService _internalDocumentService = null!;
    private ICommitteeRepository _committeeRepository = null!;
    private IGeneralElectionCommitteeRepository _generalElectionCommitteeRepository = null!;
    private IMasterDataRepository _masterDataRepository = null!;
    private IFormLetterSenderRepository _formLetterSenderRepository = null!;
    private FormLetterService _service = null!;

    [SetUp]
    public void SetUp()
    {
        _externalDocumentService = Substitute.For<Swiss.FCh.DocumentService.Client.IDocumentService>();
        _termOfOfficeDateService = Substitute.For<ITermOfOfficeDateService>();
        _internalDocumentService = Substitute.For<IDocumentService>();
        _committeeRepository = Substitute.For<ICommitteeRepository>();
        _generalElectionCommitteeRepository = Substitute.For<IGeneralElectionCommitteeRepository>();
        _masterDataRepository = Substitute.For<IMasterDataRepository>();
        _formLetterSenderRepository = Substitute.For<IFormLetterSenderRepository>();

        _service = new FormLetterService(
            _externalDocumentService,
            _termOfOfficeDateService,
            _internalDocumentService,
            _committeeRepository,
            _generalElectionCommitteeRepository,
            _masterDataRepository,
            _formLetterSenderRepository,
            NullLogger<FormLetterService>.Instance);
    }

    [Test]
    public void CreateFormLetterAsZipFile_WhenFilterDtoIsNull_ThrowsArgumentNullException()
    {
        Assert.That(async () => await _service.CreateFormLetterAsZipFile(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [TestCase("single", "word", ".docx")]
    [TestCase("combined", "pdf", ".pdf")]
    public async Task CreateFormLetterAsZipFile_GeneratesExpectedArchiveEntriesAndSortsRecipients(string exportType, string exportFileType, string expectedExtension)
    {
        var senderId = Guid.NewGuid();
        var department = new DepartmentBuilder().Build();
        var office = new OfficeBuilder().Build();
        var sender = new FormLetterSender
        {
            Id = senderId,
            Description = "GS",
            Surname = "Sender",
            GivenName = "Max",
            Department = department,
            DepartmentId = department.Id,
            Office = office,
            OfficeId = office.Id,
            SenderFunction = new FormLetterSenderFunction
            {
                Id = Guid.NewGuid(),
                Uri = "https://example.com/fn",
                TextDe = "Leiter",
                TextFr = "Chef",
                TextIt = "Capo",
                TextRm = "Chef",
                DescriptionDe = "Leiter",
                DescriptionFr = "Chef",
                DescriptionIt = "Capo",
                DescriptionRm = "Chef",
                IsDeleted = false,
                Sort = 1,
                Created = DateTime.UtcNow,
                Modified = DateTime.UtcNow,
                CreatedBy = "test@example.com",
                ModifiedBy = "test@example.com"
            },
            StreetGerman = "Bundesgasse 1",
            CityGerman = "Bern",
            StreetFrench = "Rue Fédérale 1",
            CityFrench = "Berne",
            StreetItalian = "Via Federale 1",
            CityItalian = "Berna",
            StreetRomansh = "Via Federala 1",
            CityRomansh = "Berna",
            Zip = "3003",
            Created = DateTime.UtcNow,
            Modified = DateTime.UtcNow,
            CreatedBy = "test@example.com",
            ModifiedBy = "test@example.com"
        };

        var address = new AddressBuilder().Build();
        var personZ = new PersonBuilder()
            .WithSurname("Zimmermann")
            .WithGivenName("Zoe")
            .WithCorrespondenceLanguageId(Language.GermanGuid)
            .WithCorrespondenceAddress(address)
            .Build();
        var personA = new PersonBuilder()
            .WithSurname("Aebi")
            .WithGivenName("Anna")
            .WithCorrespondenceLanguageId(Language.GermanGuid)
            .WithCorrespondenceAddress(address)
            .Build();

        var candidate1 = new MembershipCandidateBuilder()
            .WithPerson(personZ)
            .WithIsSelected(true)
            .Build();
        candidate1.ElectionTypeId = ElectionType.NewElectionGuid;

        var candidate2 = new MembershipCandidateBuilder()
            .WithPerson(personA)
            .WithIsSelected(true)
            .Build();
        candidate2.ElectionTypeId = ElectionType.ReElectionGuid;

        var geCommittee = new GeneralElectionCommitteeBuilder()
            .WithGermanDescription("Test Committee Alpha")
            .WithMembershipCandidate(candidate1)
            .WithMembershipCandidate(candidate2)
            .Build();

        _masterDataRepository.GetElectionTypes().Returns([
            new ElectionTypeBuilder().WithId(ElectionType.NewElectionGuid).Build(),
            new ElectionTypeBuilder().WithId(ElectionType.ReElectionGuid).Build()
        ]);
        _formLetterSenderRepository.GetByIdForUpdate(senderId).Returns(sender);
        _termOfOfficeDateService.GetNextTermOfOfficeDate().Returns(new TermOfOfficeDateBuilder().WithBeginDate(new DateOnly(2028, 1, 1)).WithEndDate(new DateOnly(2031, 12, 31)).Build());
        _termOfOfficeDateService.GetCurrentTermOfOfficeDate().Returns(new TermOfOfficeDateBuilder().WithBeginDate(new DateOnly(2024, 1, 1)).WithEndDate(new DateOnly(2027, 12, 31)).Build());
        _generalElectionCommitteeRepository.GetAllForFormLetter(Arg.Any<FormLetterFilterParameters>(), Arg.Any<List<Guid>>()).Returns([geCommittee]);
        _committeeRepository.GetAllForFormLetter(Arg.Any<FormLetterFilterParameters>(), Arg.Any<List<Guid>>()).Returns([]);

        FormLetterReportDto? capturedReport = null;
        _externalDocumentService.CreateWordFromTemplate(Arg.Any<string>(), Arg.Do<FormLetterReportDto>(r => capturedReport = r), "formLetter")
            .Returns(_ => new MemoryStream([1, 2, 3]));
        _externalDocumentService.CreatePdfFromTemplate(Arg.Any<string>(), Arg.Do<FormLetterReportDto>(r => capturedReport = r), "formLetter")
            .Returns(_ => new MemoryStream([4, 5, 6]));

        var filterDto = new FormLetterFilterParameters
        {
            FormLetterSenderId = senderId,
            ExportType = exportType,
            ExportFileType = exportFileType,
            FormLetterDate = new DateOnly(2027, 11, 15)
        };

        var (fileName, content) = await _service.CreateFormLetterAsZipFile(filterDto);

        using var archive = new ZipArchive(content, ZipArchiveMode.Read);
        Assert.Multiple(() =>
        {
            Assert.That(fileName, Does.EndWith(".zip"));
            Assert.That(archive.Entries, Has.Count.EqualTo(1));
            Assert.That(archive.Entries[0].Name, Does.EndWith($"_DE{expectedExtension}"));
            Assert.That(capturedReport, Is.Not.Null);
            Assert.That(capturedReport!.Memberships!.Select(m => m.Surname).ToArray(), Is.EqualTo(new[] { "Aebi", "Zimmermann" }));
        });
    }
}
