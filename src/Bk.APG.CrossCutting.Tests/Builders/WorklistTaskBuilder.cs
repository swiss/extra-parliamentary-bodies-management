using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class WorklistTaskBuilder
{
    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private Guid? _parentTaskId;
    private WorklistTask? _parentTask;
    private Guid _assignedToId;
    private EiamAssignment? _assignedTo;
    private Guid _assignedById;
    private EiamAssignment? _assignedBy;
    private readonly DateOnly _dueDate;
    private Guid _worklistTaskTypeId;
    private WorklistTaskType? _worklistTaskType;
    private Guid _worklistTaskStateId;
    private Guid? _departmentId;
    private Department? _department;
    private Guid? _officeId;
    private Office? _office;
    private Guid? _committeeId;
    private readonly Guid? _membershipId;
    private Guid? _personId;
    private Guid? _generalElectionCommitteeId;
    private GeneralElectionCommittee? _generalElectionCommittee;
    private Guid? _membershipCandidateId;
    private readonly string _description;
    private readonly Guid? _termOfOfficeDateId;

    public WorklistTaskBuilder()
    {
        _description = TestDataDefaults.NextSentence();
        _id = TestDataDefaults.NextGuid();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _parentTaskId = TestDataDefaults.NextGuid();
        _assignedToId = TestDataDefaults.NextGuid();
        _assignedById = TestDataDefaults.NextGuid();
        _dueDate = TestDataDefaults.FutureDateOnly();
        _worklistTaskTypeId = TestDataDefaults.NextGuid();
        _worklistTaskStateId = TestDataDefaults.NextGuid();
        _committeeId = TestDataDefaults.NextGuid();
        _membershipId = TestDataDefaults.NextGuid();
        _personId = TestDataDefaults.NextGuid();
        _generalElectionCommitteeId = TestDataDefaults.NextGuid();
        _membershipCandidateId = TestDataDefaults.NextGuid();
        _termOfOfficeDateId = TestDataDefaults.NextGuid();
        _departmentId = TestDataDefaults.NextGuid();
        _officeId = TestDataDefaults.NextGuid();
    }

    public WorklistTaskBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public WorklistTaskBuilder WithParentWorklistTask(WorklistTask parentTask)
    {
        ArgumentNullException.ThrowIfNull(parentTask);

        _parentTask = parentTask;
        _parentTaskId = parentTask.Id;
        return this;
    }

    public WorklistTaskBuilder WithWorklistTaskTypeId(Guid worklistTaskTypeId)
    {
        _worklistTaskTypeId = worklistTaskTypeId;
        return this;
    }

    public WorklistTaskBuilder WithWorklistTaskType(WorklistTaskType worklistTaskType)
    {
        ArgumentNullException.ThrowIfNull(worklistTaskType);

        _worklistTaskType = worklistTaskType;
        _worklistTaskTypeId = worklistTaskType.Id;
        return this;
    }

    public WorklistTaskBuilder WithWorklistTaskStateId(Guid worklistTaskStateId)
    {
        _worklistTaskStateId = worklistTaskStateId;
        return this;
    }

    public WorklistTaskBuilder WithCommitteeId(Guid committeeId)
    {
        _committeeId = committeeId;
        return this;
    }

    public WorklistTaskBuilder WithPersonId(Guid personId)
    {
        _personId = personId;
        return this;
    }

    public WorklistTaskBuilder WithMembershipCandidateId(Guid membershipCandidateId)
    {
        _membershipCandidateId = membershipCandidateId;
        return this;
    }

    public WorklistTaskBuilder WithGeneralElectionCommittee(GeneralElectionCommittee generalElectionCommittee)
    {
        ArgumentNullException.ThrowIfNull(generalElectionCommittee);

        _generalElectionCommittee = generalElectionCommittee;
        _generalElectionCommitteeId = generalElectionCommittee.Id;
        return this;
    }

    public WorklistTaskBuilder WithGeneralElectionCommitteeId(Guid generalElectionCommitteeId)
    {
        _generalElectionCommitteeId = generalElectionCommitteeId;
        return this;
    }

    public WorklistTaskBuilder WithAssignedTo(EiamAssignment assignedTo)
    {
        ArgumentNullException.ThrowIfNull(assignedTo);

        _assignedTo = assignedTo;
        _assignedToId = assignedTo.Id;
        return this;
    }

    public WorklistTaskBuilder WithAssignedBy(EiamAssignment assignedBy)
    {
        ArgumentNullException.ThrowIfNull(assignedBy);

        _assignedBy = assignedBy;
        _assignedById = assignedBy.Id;
        return this;
    }

    public WorklistTaskBuilder WithDepartment(Department department)
    {
        ArgumentNullException.ThrowIfNull(department);

        _department = department;
        _departmentId = department.Id;
        return this;
    }

    public WorklistTaskBuilder WithOffice(Office office)
    {
        ArgumentNullException.ThrowIfNull(office);

        _office = office;
        _officeId = office.Id;
        return this;
    }

    public WorklistTask Build()
    {
        return new WorklistTask
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            AssignedToId = _assignedToId,
            AssignedTo = _assignedTo ?? new EiamAssignmentBuilder().WithId(_assignedToId).Build(),
            AssignedById = _assignedById,
            AssignedBy = _assignedBy ?? new EiamAssignmentBuilder().WithId(_assignedById).Build(),
            ParentTask = _parentTask,
            ParentTaskId = _parentTaskId,
            DueDate = _dueDate,
            PersonId = _personId,
            Person = new PersonBuilder().Build(),
            CommitteeId = _committeeId,
            Committee = new CommitteeBuilder().Build(),
            MembershipId = _membershipId,
            Membership = new MembershipBuilder().Build(),
            WorklistTaskTypeId = _worklistTaskTypeId,
            WorklistTaskType = _worklistTaskType ?? new WorklistTaskTypeBuilder().WithId(_worklistTaskTypeId).Build(),
            WorklistTaskState = new WorklistTaskStateBuilder().WithId(_worklistTaskStateId).Build(),
            WorklistTaskStateId = _worklistTaskStateId,
            GeneralElectionCommitteeId = _generalElectionCommitteeId,
            GeneralElectionCommittee = _generalElectionCommittee,
            MembershipCandidateId = _membershipCandidateId,
            MembershipCandidate = new MembershipCandidateBuilder().Build(),
            Description = _description,
            TermOfOfficeDate = new TermOfOfficeDateBuilder().Build(),
            TermOfOfficeDateId = _termOfOfficeDateId,
            DepartmentId = _departmentId,
            Department = _department,
            OfficeId = _officeId,
            Office = _office,
        };
    }
}
