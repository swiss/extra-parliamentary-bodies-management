using System.Globalization;
using Bk.APG.Business.Dtos;
using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting.Exception;
using Bk.APG.CrossCutting.Tests.Builders;
using Microsoft.Extensions.Logging.Abstractions;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class MembershipServiceTests
{
    private readonly IMembershipRepository _membershipRepository = Substitute.For<IMembershipRepository>();
    private readonly ICommitteeRepository _committeeRepository = Substitute.For<ICommitteeRepository>();
    private readonly IMasterDataRepository _masterDataRepository = Substitute.For<IMasterDataRepository>();
    private readonly IAuthorizationService _authorizationService = Substitute.For<IAuthorizationService>();
    private readonly ICultureService _cultureService = Substitute.For<ICultureService>();
    private readonly IGeneralElectionService _generalElectionService = Substitute.For<IGeneralElectionService>();
    private readonly IGeneralElectionCommitteeService _generalElectionCommitteeService = Substitute.For<IGeneralElectionCommitteeService>();
    private readonly ITermOfOfficeDateService _termOfOfficeDateService = Substitute.For<ITermOfOfficeDateService>();
    private readonly IMembershipMirrorService _membershipMirrorService = Substitute.For<IMembershipMirrorService>();
    private MembershipService _service = null!;

    [SetUp]
    public void Setup()
    {
        _service = new MembershipService(_membershipRepository, _committeeRepository, _authorizationService, _cultureService, _generalElectionService,
            _generalElectionCommitteeService, _termOfOfficeDateService, _masterDataRepository, _membershipMirrorService, NullLogger<MembershipService>.Instance);
        _cultureService.GetCurrentUiCulture().Returns(new CultureInfo("de"));
        _authorizationService.HasAccessToCommittee(Arg.Any<Committee>()).Returns(true);
    }

    [TearDown]
    public void TearDown()
    {
        _generalElectionService.ClearSubstitute();
        _generalElectionCommitteeService.ClearSubstitute();
        _membershipRepository.ClearSubstitute();
        _committeeRepository.ClearSubstitute();
        _authorizationService.ClearSubstitute();
        _termOfOfficeDateService.ClearSubstitute();
        _membershipMirrorService.ClearSubstitute();
    }

    [Test]
    public async Task GetAllByPersonId_ShouldReturnData()
    {
        var personId = Guid.NewGuid();
        var memberships = new List<Membership>
        {
            new MembershipBuilder().WithPerson(new PersonBuilder().Build()).WithCommittee(new CommitteeBuilder().Build()).Build(),
            new MembershipBuilder().WithPerson(new PersonBuilder().Build()).WithCommittee(new CommitteeBuilder().Build()).Build(),
        };

        _membershipRepository.GetAllByPersonId(personId).Returns(memberships);

        var result = (await _service.GetAllByPersonId(personId)).ToList();

        Assert.That(result, Is.Not.Null);
        Assert.That(result, Has.Count.EqualTo(memberships.Count));
    }

    [Test]
    public async Task GetAllByCommitteeId_ShouldReturnData()
    {
        var committeeId = Guid.NewGuid();

        var committee = new CommitteeBuilder().WithId(committeeId).Build();

        var membership1 = new MembershipBuilder()
            .WithCommittee(committee)
            .WithPerson(new PersonBuilder()
                .WithGender(new GenderBuilder().Build())
                .WithLanguage(new LanguageBuilder().Build())
                .Build())
            .Build();

        var membership2 = new MembershipBuilder()
            .WithCommittee(committee)
            .WithPerson(new PersonBuilder()
                .WithGender(new GenderBuilder().Build())
                .WithLanguage(new LanguageBuilder().Build())
                .Build())
            .Build();

        var membershipList = new List<Membership>
        {
            membership1,
            membership2
        };

        _membershipRepository.GetAllByCommitteeId(committeeId).Returns(membershipList);
        _committeeRepository.GetById(committeeId).Returns(committee);

        var result = (await _service.GetAllByCommitteeId(committeeId)).ActiveMemberships.ToList();

        Assert.That(result, Is.Not.Null);
        Assert.That(result, Has.Count.EqualTo(membershipList.Count));
    }

    [Test]
    public async Task GetAllActiveMembershipsForCommittee_ShouldReturnData()
    {
        var committeeId = Guid.NewGuid();

        var committee = new CommitteeBuilder().WithId(committeeId).Build();

        var membership1 = new MembershipBuilder()
            .WithCommittee(committee)
            .WithPerson(new PersonBuilder()
                .WithGender(new GenderBuilder().Build())
                .WithLanguage(new LanguageBuilder().Build())
                .Build())
            .Build();

        var membership2 = new MembershipBuilder()
            .WithCommittee(committee)
            .WithPerson(new PersonBuilder()
                .WithGender(new GenderBuilder().Build())
                .WithLanguage(new LanguageBuilder().Build())
                .Build())
            .Build();

        var membershipList = new List<Membership>
        {
            membership1,
            membership2
        };

        _membershipRepository.GetAllActiveMembershipsForCommittee(committeeId).Returns(membershipList);
        _committeeRepository.GetById(committeeId).Returns(committee);

        var result = (await _service.GetAllActiveByCommitteeId(committeeId)).ToList();

        Assert.That(result, Is.Not.Null);
        Assert.That(result, Has.Count.EqualTo(membershipList.Count));
    }

    [Test]
    public async Task CreateMembership_ShouldCallRepository()
    {
        var committeeId = Guid.NewGuid();
        var membershipId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var createDto = new MembershipCreateDto
        {
            PersonId = Guid.NewGuid(),
            CommitteeId = committeeId,
            MaximumEmploymentLevel = 80,
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now),
            ElectionTypeId = Guid.NewGuid(),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            MembershipAdditionId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            Remarks = "remarks",
            RemarksStatus = "remarksStatus",
        };

        _membershipRepository.GetById(Arg.Any<Guid>()).Returns(membership);

        _committeeRepository.GetById(committeeId).Returns(committee);

        _membershipRepository.Create(Arg.Any<Membership>()).Returns(membership);

        await _service.CreateMembership(createDto);

        _authorizationService.Received(1).GetCurrentUserName();
        await _membershipRepository.Received(1).Create(Arg.Is<Membership>(x => x.PersonId == createDto.PersonId));
    }

    [Test]
    public async Task CreateMembership_InGeneralElection_ShouldInvalidateCandidateList()
    {
        var committeeId = Guid.NewGuid();
        var membershipId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.Validated).Build())
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var createDto = new MembershipCreateDto
        {
            PersonId = Guid.NewGuid(),
            CommitteeId = committeeId,
            MaximumEmploymentLevel = 80,
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now),
            ElectionTypeId = Guid.NewGuid(),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            MembershipAdditionId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            Remarks = "remarks",
            RemarksStatus = "remarksStatus",
        };

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _membershipRepository.GetById(Arg.Any<Guid>()).Returns(membership);

        _committeeRepository.GetById(committeeId).Returns(committee);

        _membershipRepository.Create(Arg.Any<Membership>()).Returns(membership);

        await _service.CreateMembership(createDto);

        await _membershipMirrorService.Received(1).InvalidateMembershipCandidateList(committeeId);
    }

    [Test]
    public async Task CreateMembership_InGeneralElection_ShouldSetFederalCouncilProposalToDirty()
    {
        var committeeId = Guid.NewGuid();
        var membershipId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.ReadyForFederalCouncilProposalForwarded).Build())
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var createDto = new MembershipCreateDto
        {
            PersonId = Guid.NewGuid(),
            CommitteeId = committeeId,
            MaximumEmploymentLevel = 80,
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now),
            ElectionTypeId = Guid.NewGuid(),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            MembershipAdditionId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            Remarks = "remarks",
            RemarksStatus = "remarksStatus",
        };

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _membershipRepository.GetById(Arg.Any<Guid>()).Returns(membership);

        _committeeRepository.GetById(committeeId).Returns(committee);

        _membershipRepository.Create(Arg.Any<Membership>()).Returns(membership);

        await _service.CreateMembership(createDto);

        await _generalElectionCommitteeService.Received(1).SetFederalCouncilProposalToDirty(committeeId);
    }

    [Test]
    public async Task CreateMembership_InGeneralElectionAndReadyForFederalCouncilProposal_ShouldNotInvalidateCandidateListButMirrorEntries()
    {
        var committeeId = Guid.NewGuid();
        var membershipId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.ReadyForFederalCouncilProposalFinalized).Build())
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var createDto = new MembershipCreateDto
        {
            PersonId = Guid.NewGuid(),
            CommitteeId = committeeId,
            MaximumEmploymentLevel = 80,
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now),
            ElectionTypeId = Guid.NewGuid(),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            MembershipAdditionId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            Remarks = "remarks",
            RemarksStatus = "remarksStatus",
        };

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _membershipRepository.GetById(Arg.Any<Guid>()).Returns(membership);

        _committeeRepository.GetById(committeeId).Returns(committee);

        _membershipRepository.Create(Arg.Any<Membership>()).Returns(membership);

        await _service.CreateMembership(createDto);

        await _membershipMirrorService.DidNotReceiveWithAnyArgs().InvalidateMembershipCandidateList(committeeId);
        await _generalElectionService.Received(1).CreateNewMembershipCandidate(membership, true);
    }

    [Test]
    public async Task GetMembershipForUpdate_ShouldReturnData()
    {
        var membershipId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithIsActive(true)
            .WithBeginDate(new DateOnly(2024, 1, 1))
            .WithEndDate(new DateOnly(2024, 2, 1))
            .WithFunctionId(Guid.NewGuid())
            .WithMaximumEmploymentLevel(1)
            .WithJustificationShorterDuty("text")
            .Build();

        _membershipRepository
            .GetById(Arg.Any<Guid>())
            .Returns(membership);

        var membershipDetail = await _service.GetMembershipForUpdate(membershipId);

        Assert.That(membershipDetail, Is.Not.Null);
        Assert.That(membershipDetail.Id, Is.EqualTo(membership.Id));
        Assert.That(membershipDetail.CanEditBeginDate, Is.False);
        Assert.That(membershipDetail.CanEdit, Is.False);
        Assert.That(membershipDetail.CanEditEndDateAndElectionType, Is.False);
    }

    [Test]
    public async Task GetMembershipForUpdate_ForFutureBeginDate_ShouldEnableEdit()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsDepartment.Returns(true);

        var permittedDepartmentId = Guid.NewGuid();

        var department = new DepartmentBuilder().WithId(permittedDepartmentId).Build();
        _authorizationService.GetDepartment().Returns(department);

        var membershipId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithBeginDate(new DateOnly(2040, 1, 1))
            .WithEndDate(new DateOnly(2050, 2, 1))
            .WithFunctionId(Guid.NewGuid())
            .WithElectionTypeId(ElectionType.NewElectionGuid)
            .WithMaximumEmploymentLevel(1)
            .WithJustificationShorterDuty("text")
            .WithCommittee(new CommitteeBuilder().WithDepartment(department).Build())
            .Build();

        _membershipRepository
            .GetById(Arg.Any<Guid>())
            .Returns(membership);

        var membershipDetail = await _service.GetMembershipForUpdate(membershipId);

        Assert.That(membershipDetail, Is.Not.Null);
        Assert.That(membershipDetail.Id, Is.EqualTo(membership.Id));
        Assert.That(membershipDetail.CanEditBeginDate, Is.True);
        Assert.That(membershipDetail.CanEdit, Is.True);
        Assert.That(membershipDetail.CanEditEndDateAndElectionType, Is.True);
    }

    [Test]
    public async Task GetMembershipForUpdate_ForDepartmentWithPermissionButInWrongElectionType_ShouldDisableEditEndDateAndFunctionType()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsDepartment.Returns(true);
        var permittedDepartmentId = Guid.NewGuid();

        var department = new DepartmentBuilder().WithId(permittedDepartmentId).Build();
        _authorizationService.GetDepartment().Returns(department);

        var membershipId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithIsActive(true)
            .WithBeginDate(new DateOnly(DateTime.Today.Year, 1, 1))
            .WithEndDate(new DateOnly(DateTime.Today.Year, 12, 31))
            .WithFunctionId(Guid.NewGuid())
            .WithElectionTypeId(ElectionType.CommitteeDissolutionWithdrawalGuid)
            .WithMaximumEmploymentLevel(1)
            .WithJustificationShorterDuty("text")
            .WithCommittee(new CommitteeBuilder().WithDepartment(department).Build())
            .Build();

        _membershipRepository
            .GetById(Arg.Any<Guid>())
            .Returns(membership);

        var membershipDetail = await _service.GetMembershipForUpdate(membershipId);

        Assert.That(membershipDetail, Is.Not.Null);
        Assert.That(membershipDetail.Id, Is.EqualTo(membership.Id));
        Assert.That(membershipDetail.CanEditBeginDate, Is.False);
        Assert.That(membershipDetail.CanEdit, Is.True);
        Assert.That(membershipDetail.CanEditEndDateAndElectionType, Is.False);
    }

    [Test]
    public async Task DeleteMembership_InGeneralElection_ShouldInvalidateCandidateList()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var committeeId = Guid.NewGuid();
        var membershipToDeleteId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.Validated).Build())
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipToDeleteId)
            .WithCommittee(committee)
            .WithCommitteeId(committee.Id)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        _membershipRepository.GetByIdForUpdate(membershipToDeleteId).Returns(membership);
        _membershipRepository.GetById(membershipToDeleteId).Returns(membership);

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _committeeRepository.GetById(committeeId).Returns(committee);

        await _service.DeleteMembership(membershipToDeleteId);

        await _membershipMirrorService.Received(1).InvalidateMembershipCandidateList(committeeId);
    }

    [Test]
    public async Task DeleteMembership_InGeneralElection_SetFederalCouncilProposalToDirty()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var committeeId = Guid.NewGuid();
        var membershipToDeleteId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.ReadyForFederalCouncilProposalForwarded).Build())
            .WithMaximalMember(5)
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipToDeleteId)
            .WithCommittee(committee)
            .WithCommitteeId(committee.Id)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        _membershipRepository.GetByIdForUpdate(membershipToDeleteId).Returns(membership);
        _membershipRepository.GetById(membershipToDeleteId).Returns(membership);

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _committeeRepository.GetById(committeeId).Returns(committee);

        await _service.DeleteMembership(membershipToDeleteId);

        await _generalElectionCommitteeService.Received(1).SetFederalCouncilProposalToDirty(committeeId);
    }

    [Test]
    public async Task UpdateMembership_InGeneralElection_ShouldInvalidateCandidateList()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var committeeId = Guid.NewGuid();
        var membershipToUpdateId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithMaximalMember(5)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.Validated).Build())
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = committee.Id,
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _committeeRepository.GetById(committeeId).Returns(committee);

        await _service.UpdateMembership(updateDto.Id, updateDto);

        await _membershipMirrorService.Received(1).InvalidateMembershipCandidateList(committeeId);
    }

    [Test]
    public async Task UpdateMembership_InGeneralElection_ShouldSetFederalCouncilProposalToDirty()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var committeeId = Guid.NewGuid();
        var membershipToUpdateId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithId(committeeId)
            .WithBeginDate(new DateOnly(1976, 1, 1))
            .WithEndDate(new DateOnly(2030, 12, 31))
            .WithCommitteeLevelId(CommitteeLevel.FederalCouncilGuid)
            .WithTermOfOfficeId(TermOfOffice.Period4YearsInGeneralElectionGuid)
            .WithMaximalMember(5)
            .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().WithCandidateListStateId(CandidateListState.ReadyForFederalCouncilProposalForwarded).Build())
            .Build();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithCommittee(committee)
            .WithFunction(new FunctionBuilder().Build())
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = committee.Id,
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        _termOfOfficeDateService.CheckForRunningGeneralElection().Returns(true);

        _committeeRepository.GetById(committeeId).Returns(committee);

        await _service.UpdateMembership(updateDto.Id, updateDto);

        await _generalElectionCommitteeService.Received(1).SetFederalCouncilProposalToDirty(committeeId);
    }

    [Test]
    public async Task UpdateMembership_WithValidDataAndRoleAdmin_ShouldUpdateMembershipProperties()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var membershipToUpdateId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithCommitteeTypeId(CommitteeType.AuthoritiesCommissionGuid)
            .Build();

        var membership = new MembershipBuilder()
            .WithCommitteeId(committee.Id)
            .WithCommittee(committee)
            .WithId(membershipToUpdateId)
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = committee.Id,
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };
        _committeeRepository.GetById(committee.Id).Returns(committee);
        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        await _service.UpdateMembership(updateDto.Id, updateDto);

        _authorizationService.Received(1).GetCurrentUserName();
        await _membershipRepository.Received(1).GetByIdForUpdate(membershipToUpdateId, updateDto.RowVersion);
        await _membershipRepository.Received(1).CommitChanges();

        Assert.That(membership, Is.Not.Null);
        Assert.Multiple(() =>
        {
            Assert.That(membership.BeginDate, Is.EqualTo(updateDto.BeginDate));
            Assert.That(membership.EndDate, Is.EqualTo(updateDto.EndDate));
            Assert.That(membership.FunctionId, Is.EqualTo(updateDto.FunctionId));
            Assert.That(membership.ElectionOfficeId, Is.EqualTo(updateDto.ElectionOfficeId));
            Assert.That(membership.ElectionTypeId, Is.EqualTo(updateDto.ElectionTypeId));
            Assert.That(membership.PersonId, Is.EqualTo(updateDto.PersonId));
            Assert.That(membership.MembershipAdditionId, Is.EqualTo(updateDto.MembershipAdditionId));
            Assert.That(membership.MaximumEmploymentLevel, Is.EqualTo(updateDto.MaximumEmploymentLevel));
            Assert.That(membership.JustificationLongerDuty, Is.EqualTo(FederalDutyJustification.GermanText));
            Assert.That(membership.JustificationShorterDuty, Is.EqualTo(updateDto.JustificationShorterDuty));
            Assert.That(membership.JustificationMemberInFederalDuty, Is.EqualTo(updateDto.JustificationMemberInFederalDuty));
            Assert.That(membership.JustificationMemberInFederalAssembly, Is.EqualTo(updateDto.JustificationMemberInFederalAssembly));
            Assert.That(membership.RequirementsProfile, Is.EqualTo(updateDto.RequirementsProfile));
            Assert.That(membership.InCorrelationWithFederalDuty, Is.EqualTo(updateDto.InCorrelationWithFederalDuty));
        });
    }

    [Test]
    public void UpdateMembership_WithChangedBeginDateAndRoleDepartment_ShouldThrowException()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsDepartment.Returns(true);

        var membershipToUpdateId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithBeginDate(new DateOnly(2025, 2, 2))
            .WithCommittee(new CommitteeBuilder().Build())
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = new Guid(),
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        Assert.That(async () => await _service.UpdateMembership(updateDto.Id, updateDto), Throws.Exception.InstanceOf<AuthorizationException>());
    }

    [Test]
    public void UpdateMembership_WithInactiveMembershipAndNotPermittedRole_ShouldThrowException()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsDepartment.Returns(true);

        var membershipToUpdateId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithEndDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-100)))
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = new Guid(),
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        Assert.That(async () => await _service.UpdateMembership(updateDto.Id, updateDto), Throws.Exception.InstanceOf<AuthorizationException>());
    }

    [Test]
    public void UpdateMembership_WithNonAuthorizedDepartment_ShouldThrowException()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsDepartment.Returns(true);

        var membershipToUpdateId = Guid.NewGuid();
        var permittedDepartmentId = Guid.NewGuid();

        var department = new DepartmentBuilder().WithId(permittedDepartmentId).Build();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithEndDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-100)))
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = new Guid(),
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _authorizationService.GetDepartment().Returns(department);
        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        Assert.That(async () => await _service.UpdateMembership(updateDto.Id, updateDto), Throws.Exception.InstanceOf<AuthorizationException>());
    }

    [Test]
    public void UpdateMembership_WithNonAuthorizedSecretariat_ShouldThrowException()
    {
        _authorizationService.IsAdmin.Returns(false);
        _authorizationService.IsSecretariat.Returns(true);

        var membershipToUpdateId = Guid.NewGuid();

        var membership = new MembershipBuilder()
            .WithId(membershipToUpdateId)
            .WithEndDate(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-100)))
            .Build();

        var committee = new CommitteeBuilder().Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = new Guid(),
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };

        _authorizationService.IsCommitteeAssigned(committee.Id).Returns(false);
        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        Assert.That(async () => await _service.UpdateMembership(updateDto.Id, updateDto), Throws.Exception.InstanceOf<AuthorizationException>());
    }

    [Test]
    public async Task UpdateMembership_WithWrongElectionType_ShouldThrowBusinessValidationException()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var membershipToUpdateId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithCommitteeTypeId(CommitteeType.AuthoritiesCommissionGuid)
            .Build();

        var membership = new MembershipBuilder()
            .WithCommitteeId(committee.Id)
            .WithCommittee(committee)
            .WithId(membershipToUpdateId)
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = committee.Id,
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = ElectionType.CommitteeDissolutionWithdrawalGuid,
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };
        _committeeRepository.GetById(committee.Id).Returns(committee);
        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        var ex = await Assert.ThrowsAsync<BusinessValidationException>(
            async () => await _service.UpdateMembership(updateDto.Id, updateDto));

        Assert.That(ex?.Message, Does.Contain("Committee dissolution withdrawal election type can only be set by the backend."));
    }

    [Test]
    public async Task UpdateMembership_WhenElectionTypeIsLocked_ShouldThrowBusinessValidationException()
    {
        _authorizationService.IsAdmin.Returns(true);
        _authorizationService.IsDepartment.Returns(false);

        var membershipToUpdateId = Guid.NewGuid();

        var committee = new CommitteeBuilder()
            .WithCommitteeTypeId(CommitteeType.AuthoritiesCommissionGuid)
            .Build();

        var membership = new MembershipBuilder()
            .WithCommitteeId(committee.Id)
            .WithCommittee(committee)
            .WithId(membershipToUpdateId)
            .WithElectionTypeId(ElectionType.CommitteeDissolutionWithdrawalGuid)
            .Build();

        var updateDto = new MembershipUpdateDto
        {
            Id = membershipToUpdateId,
            BeginDate = new DateOnly(2024, 1, 1),
            CommitteeId = committee.Id,
            EndDate = new DateOnly(2024, 2, 1),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            ElectionTypeId = Guid.NewGuid(),
            JustificationLongerDuty = "JustificationLongerDuty",
            JustificationShorterDuty = "JustificationShorterDuty",
            JustificationMemberInFederalDuty = "JustificationMemberInFederalDuty",
            JustificationMemberInFederalAssembly = "JustificationMemberInFederalAssembly",
            RequirementsProfile = "RequirementsProfile",
            MembershipAdditionId = Guid.NewGuid(),
            PersonId = Guid.NewGuid(),
            InCorrelationWithFederalDuty = true,
            MaximumEmploymentLevel = 2,
            RowVersion = 666
        };
        _committeeRepository.GetById(committee.Id).Returns(committee);
        _membershipRepository.GetByIdForUpdate(updateDto.Id, updateDto.RowVersion).Returns(membership);
        _membershipRepository.GetById(updateDto.Id).Returns(membership);

        var ex = await Assert.ThrowsAsync<BusinessValidationException>(
            async () => await _service.UpdateMembership(updateDto.Id, updateDto));

        Assert.That(ex?.Message, Does.Contain("Election type cannot be manually changed for this membership."));
    }

    [Test]
    public async Task CreateMembership_WhenUserHasNoAccessToCommittee_ShouldThrowAuthorizationException()
    {
        var committeeId = Guid.NewGuid();
        var createDto = new MembershipCreateDto
        {
            CommitteeId = committeeId,
            PersonId = Guid.NewGuid(),
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now.AddYears(1))
        };
        var committee = new CommitteeBuilder().WithId(committeeId).Build();

        _committeeRepository.GetById(committeeId).Returns(committee);
        _authorizationService.HasAccessToCommittee(committee).Returns(false);

        var ex = await Assert.ThrowsAsync<AuthorizationException>(
            async () => await _service.CreateMembership(createDto));

        Assert.That(ex?.Message, Does.Contain("Not permitted to create membership"));
    }

    [Test]
    public async Task UpdateMembership_WhenUserHasNoAccessToCommittee_ShouldThrowAuthorizationException()
    {
        var membershipId = Guid.NewGuid();
        var committeeId = Guid.NewGuid();
        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(new CommitteeBuilder().WithId(committeeId).Build())
            .Build();
        var updateDto = new MembershipUpdateDto
        {
            Id = membershipId,
            PersonId = Guid.NewGuid(),
            CommitteeId = committeeId,
            BeginDate = DateOnly.FromDateTime(DateTime.Now),
            EndDate = DateOnly.FromDateTime(DateTime.Now.AddYears(1)),
            ElectionTypeId = Guid.NewGuid(),
            FunctionId = Guid.NewGuid(),
            ElectionOfficeId = Guid.NewGuid(),
            RowVersion = 0
        };

        _membershipRepository.GetByIdForUpdate(membershipId, 0).Returns(membership);
        _authorizationService.HasAccessToCommittee(membership.Committee!).Returns(false);

        var ex = await Assert.ThrowsAsync<AuthorizationException>(
            async () => await _service.UpdateMembership(membershipId, updateDto));

        Assert.That(ex?.Message, Does.Contain("Not permitted to update membership"));
    }

    [Test]
    public async Task DeleteMembership_WhenUserHasNoAccessToCommittee_ShouldThrowAuthorizationException()
    {
        var membershipId = Guid.NewGuid();
        var committeeId = Guid.NewGuid();
        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(new CommitteeBuilder().WithId(committeeId).Build())
            .Build();

        _membershipRepository.GetByIdForUpdate(membershipId).Returns(membership);
        _authorizationService.HasAccessToCommittee(membership.Committee!).Returns(false);

        var ex = await Assert.ThrowsAsync<AuthorizationException>(
            async () => await _service.DeleteMembership(membershipId));

        Assert.That(ex?.Message, Does.Contain("Not permitted to delete membership"));
    }

    [Test]
    public async Task GetMembershipForUpdate_WhenUserHasNoAccessToCommittee_ShouldThrowAuthorizationException()
    {
        var membershipId = Guid.NewGuid();
        var committeeId = Guid.NewGuid();
        var membership = new MembershipBuilder()
            .WithId(membershipId)
            .WithCommittee(new CommitteeBuilder().WithId(committeeId).Build())
            .Build();

        _membershipRepository.GetById(membershipId).Returns(membership);
        _authorizationService.HasAccessToCommittee(membership.Committee!).Returns(false);

        var ex = await Assert.ThrowsAsync<AuthorizationException>(
            async () => await _service.GetMembershipForUpdate(membershipId));

        Assert.That(ex?.Message, Does.Contain("Not permitted to access membership"));
    }
}
