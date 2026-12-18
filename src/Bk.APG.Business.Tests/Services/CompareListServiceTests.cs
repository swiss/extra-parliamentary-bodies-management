using System.Globalization;
using Bk.APG.Business.Dtos;
using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting.Tests.Builders;
using Microsoft.Extensions.Logging.Abstractions;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class CompareListServiceTests
{
    private Swiss.FCh.DocumentService.Client.IDocumentService _documentService = null!;
    private IEiamAssignmentService _eiamAssignmentService = null!;
    private ICultureService _cultureService = null!;
    private ICommitteeRepository _committeeRepository = null!;
    private IMasterDataRepository _masterDataRepository = null!;
    private CompareListService _service = null!;

    [SetUp]
    public void SetUp()
    {
        _documentService = Substitute.For<Swiss.FCh.DocumentService.Client.IDocumentService>();
        _eiamAssignmentService = Substitute.For<IEiamAssignmentService>();
        _cultureService = Substitute.For<ICultureService>();
        _committeeRepository = Substitute.For<ICommitteeRepository>();
        _masterDataRepository = Substitute.For<IMasterDataRepository>();

        _service = new CompareListService(
            _documentService,
            _eiamAssignmentService,
            _cultureService,
            _committeeRepository,
            _masterDataRepository,
            NullLogger<CompareListService>.Instance);
    }

    [Test]
    public void GenerateDocument_WhenFilterDtoIsNull_ThrowsArgumentNullException()
    {
        Assert.That(async () => await _service.GenerateDocument(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [TestCaseSource(typeof(ReportTestCases), nameof(ReportTestCases.ReportCultures))]
    public async Task GenerateDocument_WithMixedDepartmentsAndCommitteeTypes_FiltersAndSelectsCultureTemplate(string cultureName)
    {
        var expectedTemplatePath = cultureName == "fr"
            ? "Templates/Compare_List_French.docx"
            : "Templates/Compare_List_German.docx";
        var allowedType = new CommitteeTypeBuilder().WithId(CommitteeType.AuthoritiesCommissionGuid).Build();
        var excludedType = new CommitteeTypeBuilder().WithId(Guid.NewGuid()).Build();
        var eda = new DepartmentBuilder().WithUri("https://example.com/dept/eda").Build();
        var bk = new DepartmentBuilder().WithUri(Department.BkUri).Build();

        var activeCommittee = new CommitteeBuilder()
            .WithDepartment(eda)
            .WithCommitteeType(allowedType)
            .WithBeginDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-10)))
            .WithEndDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)))
            .Build();
        var inactiveCommittee = new CommitteeBuilder()
            .WithDepartment(eda)
            .WithCommitteeType(allowedType)
            .WithBeginDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-100)))
            .WithEndDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-5)))
            .Build();
        var newCommittee = new CommitteeBuilder().WithDepartment(eda).WithCommitteeType(allowedType).Build();
        var disbandedCommittee = new CommitteeBuilder().WithDepartment(eda).WithCommitteeType(allowedType).Build();

        var date1 = new DateOnly(2024, 1, 1);
        var date2 = new DateOnly(2028, 1, 1);
        var filterDto = new ReportFilterParametersDto
        {
            DocumentType = ReportType.CompareListGeneralElection,
            AnalysisDate1 = date1,
            AnalysisDate2 = date2
        };

        _eiamAssignmentService.GetPermittedIds().Returns((Guid.Empty, Guid.Empty, Guid.Empty));
        _masterDataRepository.GetCommitteeTypes().Returns([allowedType, excludedType]);
        _masterDataRepository.GetDepartments().Returns([eda, bk]);
        _committeeRepository.GetByFilterForReport(Guid.Empty, Guid.Empty, Guid.Empty, filterDto, date1).Returns([activeCommittee, inactiveCommittee]);
        _committeeRepository.GetByFilterForReport(Guid.Empty, Guid.Empty, Guid.Empty, filterDto, date2).Returns([activeCommittee]);
        _committeeRepository.GetNewCommitteesByFilterForReport(Guid.Empty, Guid.Empty, Guid.Empty, filterDto, date1, date2).Returns([newCommittee]);
        _committeeRepository.GetDisbandedCommitteesByFilterForReport(Guid.Empty, Guid.Empty, Guid.Empty, filterDto, date1, date2).Returns([disbandedCommittee]);
        _cultureService.GetCurrentUiCulture().Returns(new CultureInfo(cultureName));

        CompareListDto? capturedDto = null;
        using var expectedStream = new MemoryStream([1, 2, 3]);
        _documentService.CreateWordFromTemplate(expectedTemplatePath, Arg.Do<CompareListDto>(dto => capturedDto = dto), "compareList")
            .Returns(expectedStream);

        var (fileName, content) = await _service.GenerateDocument(filterDto);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(fileName, Does.EndWith(".docx"));
            Assert.That(content, Is.SameAs(expectedStream));
            Assert.That(capturedDto, Is.Not.Null);
            Assert.That(capturedDto!.StartYear, Is.EqualTo("2024"));
            Assert.That(capturedDto.EndYear, Is.EqualTo("2028"));
            Assert.That(capturedDto.CommitteeTypes!.Select(t => t.CommitteeTypeId), Is.EquivalentTo(new[] { CommitteeType.AuthoritiesCommissionGuid }));
            Assert.That(capturedDto.CommitteeTypes!.Single().Departments!.Select(d => d.DepartmentId), Is.EquivalentTo(new[] { eda.Id }));
            Assert.That(capturedDto.NewCommittees, Has.Exactly(1).Items);
            Assert.That(capturedDto.DisbandedCommittees, Has.Exactly(1).Items);
        }
    }
}
