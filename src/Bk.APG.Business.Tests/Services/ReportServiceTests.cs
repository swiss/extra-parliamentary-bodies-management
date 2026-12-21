using System.Globalization;
using Bk.APG.Business.Dtos;
using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting.Tests.Builders;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class ReportServiceTests
{
    private Swiss.FCh.DocumentService.Client.IDocumentService _documentService = null!;
    private ICultureService _cultureService = null!;
    private ITermOfOfficeDateService _termOfOfficeDateService = null!;
    private IElectoralListService _electoralListService = null!;
    private ICompareListService _compareListService = null!;
    private IEiamAssignmentService _eiamAssignmentService = null!;
    private IGeneralMeasureService _generalMeasureService = null!;
    private ICommitteeRepository _committeeRepository = null!;
    private IGeneralElectionCommitteeRepository _generalElectionCommitteeRepository = null!;
    private IMasterDataRepository _masterDataRepository = null!;
    private IGeneralMeasureRepository _generalMeasureRepository = null!;
    private IConfiguration _configuration = null!;
    private ReportService _service = null!;

    [SetUp]
    public void SetUp()
    {
        _documentService = Substitute.For<Swiss.FCh.DocumentService.Client.IDocumentService>();
        _cultureService = Substitute.For<ICultureService>();
        _termOfOfficeDateService = Substitute.For<ITermOfOfficeDateService>();
        _electoralListService = Substitute.For<IElectoralListService>();
        _compareListService = Substitute.For<ICompareListService>();
        _eiamAssignmentService = Substitute.For<IEiamAssignmentService>();
        _generalMeasureService = Substitute.For<IGeneralMeasureService>();
        _committeeRepository = Substitute.For<ICommitteeRepository>();
        _generalElectionCommitteeRepository = Substitute.For<IGeneralElectionCommitteeRepository>();
        _masterDataRepository = Substitute.For<IMasterDataRepository>();
        _generalMeasureRepository = Substitute.For<IGeneralMeasureRepository>();
        _configuration = Substitute.For<IConfiguration>();

        _service = new ReportService(
            _documentService,
            _cultureService,
            _termOfOfficeDateService,
            _electoralListService,
            _compareListService,
            _eiamAssignmentService,
            _generalMeasureService,
            _committeeRepository,
            _generalElectionCommitteeRepository,
            _masterDataRepository,
            _generalMeasureRepository,
            NullLogger<ReportService>.Instance,
            _configuration);
    }

    [Test]
    public void GetReport_WhenFilterDtoIsNull_ThrowsArgumentNullException()
    {
        Assert.That(async () => await _service.GetReport(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [TestCase(ReportType.ElectoralListOnline, "ElectoralList_Internet")]
    [TestCase(ReportType.ElectoralListFC, "ElectoralList_FederalCouncil")]
    public async Task GetReport_ForElectoralListTypes_DelegatesToElectoralListService(ReportType reportType, string expectedTemplate)
    {
        var filterDto = new ReportFilterParametersDto { DocumentType = reportType };
        using var expectedStream = new MemoryStream([1, 2, 3]);
        _electoralListService.GenerateDocument(filterDto, expectedTemplate).Returns(("electoral.docx", expectedStream));

        var (fileName, content) = await _service.GetReport(filterDto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(fileName, Is.EqualTo("electoral.docx"));
            Assert.That(content, Is.SameAs(expectedStream));
        }
        await _electoralListService.Received(1).GenerateDocument(filterDto, expectedTemplate);
    }

    [Test]
    public async Task GetReport_ForCompareListGeneralElection_DelegatesToCompareListService()
    {
        var filterDto = new ReportFilterParametersDto { DocumentType = ReportType.CompareListGeneralElection };
        using var expectedStream = new MemoryStream([4, 5, 6]);
        _compareListService.GenerateDocument(filterDto).Returns(("compare.docx", expectedStream));

        var (fileName, content) = await _service.GetReport(filterDto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(fileName, Is.EqualTo("compare.docx"));
            Assert.That(content, Is.SameAs(expectedStream));
        }
        await _compareListService.Received(1).GenerateDocument(filterDto);
    }

    [TestCaseSource(typeof(ReportTestCases), nameof(ReportTestCases.ReportCultures))]
    public async Task GetReport_ForVacancies_SelectsCultureTemplateAndExcludesBkDepartment(string cultureName)
    {
        var expectedTemplatePath = cultureName switch
        {
            "fr" => "Templates/Vacancies_Report_French.docx",
            "it" => "Templates/Vacancies_Report_Italian.docx",
            _ => "Templates/Vacancies_Report_German.docx"
        };
        var eda = new DepartmentBuilder().WithUri("https://example.com/dept/eda").Build();
        var bk = new DepartmentBuilder().WithUri(Department.BkUri).Build();
        var committee = new CommitteeBuilder()
            .WithDepartment(eda)
            .Build();

        _eiamAssignmentService.GetPermittedIds().Returns((Guid.Empty, Guid.Empty, Guid.Empty));
        _masterDataRepository.GetDepartments().Returns([eda, bk]);
        _cultureService.GetCurrentUiCulture().Returns(new CultureInfo(cultureName));
        _termOfOfficeDateService.GetNextTermOfOfficeDate().Returns(new TermOfOfficeDateBuilder()
            .WithBeginDate(new DateOnly(2028, 1, 1))
            .WithEndDate(new DateOnly(2031, 12, 31))
            .Build());
        _committeeRepository.GetByFilterForReport(Guid.Empty, Guid.Empty, Guid.Empty, Arg.Any<ReportFilterParametersDto>(), Arg.Any<DateOnly?>())
            .Returns([committee]);

        VacanciesReportDto? capturedDto = null;
        using var expectedStream = new MemoryStream([7, 8]);
        _documentService.CreateWordFromTemplate(expectedTemplatePath, Arg.Do<VacanciesReportDto>(dto => capturedDto = dto), "vacanciesReport")
            .Returns(expectedStream);

        var filterDto = new ReportFilterParametersDto
        {
            DocumentType = ReportType.Vacancies,
            ReleasedCommittees = true
        };

        var (fileName, content) = await _service.GetReport(filterDto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(fileName, Does.EndWith(".docx"));
            Assert.That(content, Is.SameAs(expectedStream));
            Assert.That(capturedDto, Is.Not.Null);
            Assert.That(capturedDto!.OnlyReleased, Is.True);
            Assert.That(capturedDto.TermOfOfficeDateRange, Does.Contain("2028").And.Contain("2031"));
            Assert.That(capturedDto.Departments, Is.Not.Null);
            Assert.That(capturedDto.Departments, Has.None.Matches<ReportDepartmentWithCommitteesDto>(d => d is not null && d.Name == bk.GetText()));
        }
    }
}
