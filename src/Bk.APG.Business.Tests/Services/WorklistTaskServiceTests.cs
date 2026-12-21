using Bk.APG.Business.Dtos;
using Bk.APG.Business.Models;
using Bk.APG.Business.Repositories;
using Bk.APG.Business.Services;
using Bk.APG.CrossCutting;
using Bk.APG.CrossCutting.Exception;
using Bk.APG.CrossCutting.Tests.Builders;
using Bogus;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace Bk.APG.Business.Tests.Services;

[TestFixture]
internal class WorklistTaskServiceTests
{
    private readonly IWorklistTaskRepository _worklistTaskRepository = Substitute.For<IWorklistTaskRepository>();
    private readonly IAuthorizationService _authorizationService = Substitute.For<IAuthorizationService>();
    private readonly ICommitteeRepository _committeeRepository = Substitute.For<ICommitteeRepository>();
    private readonly ILogger<WorklistTaskService> _logger = NullLogger<WorklistTaskService>.Instance;
    private readonly IEiamAssignmentRepository _eiamAssignmentRepository = Substitute.For<IEiamAssignmentRepository>();
    private readonly IGeneralElectionCommitteeRepository _generalElectionCommitteeRepository = Substitute.For<IGeneralElectionCommitteeRepository>();

    private WorklistTaskService _service = null!;

    [SetUp]
    public void SetUp()
    {
        _service = new WorklistTaskService(
            _worklistTaskRepository,
            _authorizationService,
            _committeeRepository,
            _eiamAssignmentRepository,
            _generalElectionCommitteeRepository,
            _logger);
    }

    [TearDown]
    public void TearDown()
    {
        _worklistTaskRepository.ClearSubstitute();
        _authorizationService.ClearSubstitute();
        _committeeRepository.ClearSubstitute();
        _eiamAssignmentRepository.ClearSubstitute();
        _generalElectionCommitteeRepository.ClearSubstitute();
    }

    [Test]
    public async Task GetWorklistTasks_ShouldReturnResult()
    {
        var pagingDto = new PagingParametersDto { PageIndex = 26, PageSize = 2 };
        var filtersDto = new WorklistFilterParametersDto();
        const string sortKey = "assignedToRole";
        const SortDirection sortDirection = SortDirection.Asc;
        var resultFromRepository = new PagedResult<WorklistTask>
        {
            Total = 276,
            Index = 25,
            Items =
            [
                new WorklistTaskBuilder().Build(),
                new WorklistTaskBuilder().Build()
            ]
        };
        _worklistTaskRepository
            .GetAll(Arg.Any<PagingParameters>(), Arg.Any<WorklistFilterParameters?>(), Arg.Any<string?>(), Arg.Any<SortDirection?>())
            .Returns(resultFromRepository);

        var worklistTasks = await _service.GetWorklistTasks(pagingDto, filtersDto, sortKey, sortDirection);

        await _worklistTaskRepository.Received(1).GetAll(
            Arg.Is<PagingParameters>(p => p.PageIndex == pagingDto.PageIndex && p.PageSize == pagingDto.PageSize),
            Arg.Any<WorklistFilterParameters?>(),
            Arg.Is(sortKey),
            Arg.Is(sortDirection));

        Assert.That(worklistTasks, Is.Not.Null);
        Assert.Multiple(() =>
        {
            Assert.That(worklistTasks.Index, Is.EqualTo(resultFromRepository.Index));
            Assert.That(worklistTasks.Total, Is.EqualTo(resultFromRepository.Total));
            Assert.That(worklistTasks.Items.Count(), Is.EqualTo(resultFromRepository.Items.Count()));
        });
    }

    [Test]
    public async Task GetWorklistTasks_ForObserver_ShouldReturnEmptyResult()
    {
        _authorizationService.IsObserver.Returns(true);

        var worklistTasks = await _service.GetWorklistTasks(null!, null!, null!, null!);

        await _worklistTaskRepository.DidNotReceiveWithAnyArgs().GetAll(Arg.Any<PagingParameters>(), Arg.Any<WorklistFilterParameters>(), Arg.Any<string>(), Arg.Any<SortDirection>());

        Assert.That(worklistTasks, Is.Not.Null);
        using (Assert.EnterMultipleScope())
        {
            Assert.That(worklistTasks.Index, Is.Zero);
            Assert.That(worklistTasks.Total, Is.Zero);
            Assert.That(worklistTasks.Items, Is.Empty);
        }
    }

    [Test]
    public async Task CreateWorklistTask_WithDto_ShouldReturnResult()
    {
        _authorizationService.GetCurrentUserName().Returns("userName");
        var createDto = new Faker<WorklistTaskCreateDto>().RuleForType(typeof(Guid?), x => new Guid?(x.Random.Guid()));
        _worklistTaskRepository.Create(Arg.Any<WorklistTask>()).Returns(new WorklistTaskBuilder().Build());

        await _service.CreateWorklistTaskByAdmin(createDto);

        _authorizationService.Received(1).GetCurrentUserName();
        await _worklistTaskRepository.Received(1).Create(Arg.Any<WorklistTask>());
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_ShouldReturnResult()
    {
        var worklistTask = new WorklistTaskBuilder().Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(worklistTask.AssignedTo!);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);
        Assert.That(result, Is.Not.Null);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsParentOfAssignedOfficeAndTaskTypeIsIncorrect_ShouldNotAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.GeneralElectionStart)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.False);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsParentOfAssignedOfficeAndTaskStateIsIncorrect_ShouldNotAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Completed)
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.ReadyForFederalCouncilProposal)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.False);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsParentOfAssignedOffice_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenTaskIsAssignedToAdmin_ShouldNotAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var adminEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Admin).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(adminEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.False);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsAdminAndParentOfAssignedDepartment_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Admin).Build();
        var departmentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(departmentEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsAdminOfParentDepartmentOfAssignedOffice_ShouldNotAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Admin).Build();
        var departmentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).WithParent(currentEiamAssignment).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(departmentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.False);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenTaskTypeIsCandidateListForward_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListForward)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenTaskTypeIsCandidateListApprove_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(officeEiamAssignment)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListApprove)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsParentOfAssignedSecretariat_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).Build();
        var secretariatEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Secretariat).WithParent(currentEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Inactive)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .WithAssignedTo(secretariatEiamAssignment)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsGrandparentOfAssignedSecretariat_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();
        var officeEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).WithParent(currentEiamAssignment).Build();
        var secretariatEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Secretariat).WithParent(officeEiamAssignment).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListCreate)
            .WithAssignedTo(secretariatEiamAssignment)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsAssigner_ShouldAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Inactive)
            .WithAssignedBy(currentEiamAssignment).Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.True);
    }

    [Test]
    public async Task GetWorklistTaskForUpdate_WhenCurrentUserIsAssignerOfCompletedTask_ShouldNotAllowEdit()
    {
        var currentEiamAssignment = new EiamAssignmentBuilder().WithRole(Role.Department).Build();

        _authorizationService.GetCurrentEiamAssignment().Returns(currentEiamAssignment);

        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskStateId(WorklistTaskState.Completed)
            .WithAssignedBy(currentEiamAssignment)
            .Build();
        var id = Guid.NewGuid();
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        var result = await _service.GetWorklistTaskForUpdate(id);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.CanEdit, Is.False);
    }

    [Test]
    public async Task UpdateWorklistTask_WithDto_ShouldReturnResult()
    {
        var updateDto = new Faker<WorklistTaskUpdateDto>().Generate();
        var id = updateDto.Id;
        var worklistTask = new WorklistTaskBuilder().Build();
        worklistTask.Created = DateTime.Today.AddDays(-1);
        updateDto.DueDate = DateOnly.FromDateTime(DateTime.Today);
        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTask);

        await _service.UpdateWorklistTask(id, updateDto);

        await _worklistTaskRepository.Received(1).GetByIdForUpdate(id);
        await _worklistTaskRepository.Received(1).Update(Arg.Any<WorklistTask>());
    }

    [Test]
    public async Task UpdateWorklistTask_WhenDueDateChanges_ShouldUpdateNonCompletedDepartmentTask()
    {
        var id = Guid.NewGuid();
        var committeeId = Guid.NewGuid();
        var dueDate = DateOnly.FromDateTime(DateTime.Today);

        var updateDto = new WorklistTaskUpdateDto
        {
            Id = id,
            DueDate = dueDate,
            WorklistTaskType = WorklistTaskType.CandidateListApprove.ToString(),
            WorklistTaskState = WorklistTaskState.Active.ToString(),
            AssignedBy = Role.Department.ToString(),
            AssignedTo = Role.Office.ToString(),
        };

        var worklistTaskForSecretariat = new WorklistTaskBuilder()
            .WithCommitteeId(committeeId)
            .WithAssignedTo(
                new EiamAssignmentBuilder()
                    .WithRole(Role.Secretariat)
                    .Build())
            .Build();

        worklistTaskForSecretariat.Created = DateTime.Today.AddDays(-1);

        var worklistPendingTaskForDepartment = new WorklistTaskBuilder()
            .WithCommitteeId(committeeId)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListApprove)
            .WithAssignedTo(
                new EiamAssignmentBuilder()
                    .WithRole(Role.Department)
                    .Build())
            .Build();

        var worklistCompletedTaskForDepartment = new WorklistTaskBuilder()
            .WithCommitteeId(committeeId)
            .WithWorklistTaskStateId(WorklistTaskState.Completed)
            .WithWorklistTaskTypeId(WorklistTaskType.CandidateListApprove)
            .WithAssignedTo(
                new EiamAssignmentBuilder()
                    .WithRole(Role.Department)
                    .Build())
            .Build();

        worklistCompletedTaskForDepartment.DueDate = new DateOnly(2025, 1, 2);

        _worklistTaskRepository.GetByIdForUpdate(id).Returns(worklistTaskForSecretariat);
        _worklistTaskRepository.GetAllByCommitteeIdForUpdate(worklistTaskForSecretariat.CommitteeId!.Value).Returns([worklistPendingTaskForDepartment, worklistCompletedTaskForDepartment]);

        await _service.UpdateWorklistTask(id, updateDto);

        Assert.Multiple(() =>
        {
            Assert.That(worklistPendingTaskForDepartment.DueDate, Is.EqualTo(DateOnly.FromDateTime(DateTime.Today).AddDays(7)));
            Assert.That(worklistCompletedTaskForDepartment.DueDate, Is.EqualTo(new DateOnly(2025, 1, 2)));
        });
    }

    [Test]
    public void UpdateWorklistTask_WhenDueDateIsBeforeCreationDate_ShouldThrowBusinessValidationException()
    {
        var updateDto = new Faker<WorklistTaskUpdateDto>().Generate();
        var worklistTask = new WorklistTaskBuilder().Build();
        worklistTask.Created = DateTime.Today;
        updateDto.DueDate = DateOnly.FromDateTime(DateTime.Today.AddDays(-1));
        _worklistTaskRepository.GetByIdForUpdate(updateDto.Id).Returns(worklistTask);

        Assert.That(async () => await _service.UpdateWorklistTask(updateDto.Id, updateDto), Throws.Exception.InstanceOf<BusinessValidationException>());
    }

    [Test]
    public async Task RemoveAllGeneralElectionTasks_ShouldDeleteTasksAndLog()
    {
        var termOfOfficeDateId = Guid.NewGuid();
        var tasks = new List<WorklistTask>
        {
            new WorklistTaskBuilder().Build(),
            new WorklistTaskBuilder().Build()
        };
        _worklistTaskRepository.GetByTermOfOfficeDateId(termOfOfficeDateId).Returns(tasks);

        await _service.RemoveAllGeneralElectionTasks(termOfOfficeDateId);

        await _worklistTaskRepository.Received(1).GetByTermOfOfficeDateId(termOfOfficeDateId);
        _worklistTaskRepository.Received(1).DeleteRange(tasks);
    }

    [Test]
    public async Task ForwardWorklistTask_WithGeneralElectionDispatchForSmallDepartment_ShouldCreateTasksAndCompleteParent()
    {
        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskTypeId(WorklistTaskType.GeneralElectionDispatch)
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(new EiamAssignmentBuilder().WithRole(Role.Department).Build())
            .WithDepartment(new DepartmentBuilder().WithIsBigDepartment(false).Build())
            .Build();
        var forwardDto = new WorklistTaskForwardDto
        {
            CandidateListDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CandidateListDescription = "Test description",
            CommitteeDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CommitteeDescription = "Test"
        };
        var committees = new List<Committee>
        {
            new CommitteeBuilder()
                .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().Build())
                .Build()
        };

        _worklistTaskRepository.GetByIdForForward(worklistTask.Id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(worklistTask.AssignedTo!);
        _committeeRepository.GetForGeneralElectionByDepartmentId(worklistTask.DepartmentId!.Value).Returns(committees);
        _authorizationService.GetCurrentUserName().Returns("testUser");

        await _service.ForwardWorklistTask(worklistTask.Id, forwardDto);

        await _worklistTaskRepository.Received(1).CreateRange(Arg.Is<List<WorklistTask>>(x => x.Count == 2));
        await _worklistTaskRepository.Received(1).Update(Arg.Is<WorklistTask>(x => x.WorklistTaskStateId == WorklistTaskState.Completed));
        await _generalElectionCommitteeRepository.Received(1).GetByDepartmentId(worklistTask.DepartmentId!.Value);
        await _generalElectionCommitteeRepository.Received(1).CommitChanges();
    }

    [Test]
    public async Task ForwardWorklistTask_WithGeneralElectionDispatchForBigDepartmentToOffice_ShouldCreateTasksAndCompleteParent()
    {
        var officeAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).Build();
        var departmentAssignment = new EiamAssignmentBuilder()
            .WithRole(Role.Department)
            .WithChildren([officeAssignment])
            .Build();
        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskTypeId(WorklistTaskType.GeneralElectionDispatch)
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithAssignedTo(departmentAssignment)
            .WithDepartment(new DepartmentBuilder().WithIsBigDepartment(true).Build())
            .Build();
        var forwardDto = new WorklistTaskForwardDto
        {
            CandidateListDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CandidateListDescription = "Test description",
            CommitteeDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CommitteeDescription = "Test"
        };

        _worklistTaskRepository.GetByIdForForward(worklistTask.Id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(worklistTask.AssignedTo!);
        _authorizationService.GetCurrentUserName().Returns("testUser");
        await _service.ForwardWorklistTask(worklistTask.Id, forwardDto);

        await _worklistTaskRepository.Received(1).CreateRange(Arg.Is<List<WorklistTask>>(x => x.Count == 1));
        await _worklistTaskRepository.Received(1).Update(Arg.Is<WorklistTask>(x => x.WorklistTaskStateId == WorklistTaskState.Completed));
        await _generalElectionCommitteeRepository.Received(1).GetByDepartmentId(worklistTask.AssignedTo!.DepartmentId!.Value);
        await _generalElectionCommitteeRepository.Received(1).CommitChanges();
    }

    [Test]
    public async Task ForwardWorklistTask_WithGeneralElectionDispatchForBigDepartmentFromOffice_ShouldCreateTasksAndCompleteParent()
    {
        var officeAssignment = new EiamAssignmentBuilder().WithRole(Role.Office).Build();
        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskTypeId(WorklistTaskType.GeneralElectionDispatch)
            .WithWorklistTaskStateId(WorklistTaskState.Active)
            .WithParentWorklistTask(new WorklistTaskBuilder().Build())
            .WithAssignedTo(officeAssignment)
            .WithDepartment(new DepartmentBuilder().WithIsBigDepartment(true).Build())
            .WithOffice(new OfficeBuilder().WithDepartment(new DepartmentBuilder().WithIsBigDepartment(true).Build()).Build())
            .Build();
        var forwardDto = new WorklistTaskForwardDto
        {
            CandidateListDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CandidateListDescription = "Test description",
            CommitteeDueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10)),
            CommitteeDescription = "Test"
        };
        var committees = new List<Committee>
        {
            new CommitteeBuilder()
                .WithGeneralElectionCommittee(new GeneralElectionCommitteeBuilder().Build())
                .Build()
        };

        _worklistTaskRepository.GetByIdForForward(worklistTask.Id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(worklistTask.AssignedTo!);
        _committeeRepository.GetForGeneralElectionByOfficeId(Arg.Any<Guid>()).Returns(committees);
        _authorizationService.GetCurrentUserName().Returns("testUser");

        await _service.ForwardWorklistTask(worklistTask.Id, forwardDto);

        await _worklistTaskRepository.Received(1).CreateRange(Arg.Is<List<WorklistTask>>(x => x.Count == 3));
        await _worklistTaskRepository.Received(1).Update(Arg.Is<WorklistTask>(x => x.WorklistTaskStateId == WorklistTaskState.Completed));
        await _generalElectionCommitteeRepository.Received(1).GetByOfficeId(worklistTask.OfficeId!.Value);
        await _generalElectionCommitteeRepository.Received(1).CommitChanges();
    }

    [Test]
    public async Task ForwardWorklistTask_WithUnsupportedTaskType_ShouldThrowNotSupportedException()
    {
        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskTypeId(Guid.NewGuid())
            .Build();
        var forwardDto = new Faker<WorklistTaskForwardDto>().Generate();

        _worklistTaskRepository.GetByIdForForward(worklistTask.Id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(worklistTask.AssignedTo!);

        await Assert.ThrowsAsync<NotSupportedException>(async () => await _service.ForwardWorklistTask(worklistTask.Id, forwardDto));
    }

    [Test]
    public async Task ForwardWorklistTask_WhenCannotBeForwarded_ShouldThrowNotSupportedException()
    {
        var worklistTask = new WorklistTaskBuilder()
            .WithWorklistTaskTypeId(WorklistTaskType.GeneralElectionDispatch)
            .Build();
        var forwardDto = new Faker<WorklistTaskForwardDto>().Generate();

        _worklistTaskRepository.GetByIdForForward(worklistTask.Id).Returns(worklistTask);
        _authorizationService.GetCurrentEiamAssignment().Returns(new EiamAssignment { Id = Guid.NewGuid(), ExternalId = "other", Role = Role.Department });

        await Assert.ThrowsAsync<NotSupportedException>(async () => await _service.ForwardWorklistTask(worklistTask.Id, forwardDto));
    }

    [Test]
    public async Task CreateWorklistTasksForSingleCommitteeInBigDepartment_WithDto_ShouldReturnResult()
    {
        _authorizationService.GetCurrentUserName().Returns("userName");

        var department = new DepartmentBuilder().WithIsBigDepartment(true).Build();
        var office = new OfficeBuilder().WithDepartment(department).Build();
        var geCommittee = new GeneralElectionCommitteeBuilder().WithDepartment(department).WithOffice(office).WithOfficeId(office.Id).Build();
        var parentTask = new WorklistTaskBuilder().WithDepartment(department).WithWorklistTaskStateId(WorklistTaskState.Completed).Build();
        var worklistTask = new WorklistTaskBuilder().WithDepartment(department).WithOffice(office).WithParentWorklistTask(parentTask).Build();
        parentTask.OfficeId = null;
        worklistTask.OfficeId = office.Id;
        var worklistTasks = new List<WorklistTask>
        {
            parentTask,
            worklistTask
        };
        var committee = new CommitteeBuilder().WithDepartment(department).WithOffice(office).WithOfficeId(office.Id).WithGeneralElectionCommittee(geCommittee).Build();

        await _service.CreateWorklistTasksForSingleCommittee(committee, worklistTasks);

        _authorizationService.Received(1).GetCurrentUserName();
        await _worklistTaskRepository.Received(1).CreateRange(Arg.Is<List<WorklistTask>>(x => x.Count == 3));
    }

    [Test]
    public async Task CreateWorklistTasksForSingleCommitteeInSmallDepartment_WithDto_ShouldReturnResult()
    {
        _authorizationService.GetCurrentUserName().Returns("userName");

        var department = new DepartmentBuilder().WithIsBigDepartment(false).Build();
        var office = new OfficeBuilder().WithDepartment(department).Build();
        var geCommittee = new GeneralElectionCommitteeBuilder().WithDepartment(department).WithOffice(office).WithOfficeId(office.Id).Build();
        var parentTask = new WorklistTaskBuilder().WithDepartment(department).WithWorklistTaskStateId(WorklistTaskState.Completed).Build();
        var worklistTask = new WorklistTaskBuilder().WithDepartment(department).WithOffice(office).WithParentWorklistTask(parentTask).Build();
        parentTask.OfficeId = null;
        worklistTask.OfficeId = office.Id;
        var worklistTasks = new List<WorklistTask>
        {
            parentTask,
            worklistTask
        };
        var committee = new CommitteeBuilder().WithDepartment(department).WithOffice(office).WithOfficeId(office.Id).WithGeneralElectionCommittee(geCommittee).Build();

        await _service.CreateWorklistTasksForSingleCommittee(committee, worklistTasks);

        _authorizationService.Received(1).GetCurrentUserName();
        await _worklistTaskRepository.Received(1).CreateRange(Arg.Is<List<WorklistTask>>(x => x.Count == 2));
    }
}
