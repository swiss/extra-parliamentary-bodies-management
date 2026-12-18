using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class EiamAssignmentBuilder
{

    private Guid _id;
    private string _externalId;
    private Role _role;
    private Committee? _committee;
    private Guid _committeeId;
    private Department? _department;
    private readonly List<EiamAssignment> _children;
    private readonly Guid? _departmentId;
    private EiamAssignment? _parent;
    private Guid? _parentId;

    public EiamAssignmentBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _externalId = TestDataDefaults.NextString();
        _role = Role.Admin;
        _committee = null;
        _committeeId = TestDataDefaults.NextGuid();
        _department = null;
        _children = [];
        _departmentId = TestDataDefaults.NextGuid();
        _parentId = TestDataDefaults.NextGuid();
        _parent = null;
    }

    public EiamAssignmentBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public EiamAssignmentBuilder WithExternalId(string externalId)
    {
        _externalId = externalId;
        return this;
    }

    public EiamAssignmentBuilder WithRole(Role role)
    {
        _role = role;
        return this;
    }

    public EiamAssignmentBuilder WithCommittee(Committee committee)
    {
        ArgumentNullException.ThrowIfNull(committee);

        _committee = committee;
        _committeeId = committee.Id;
        return this;
    }

    public EiamAssignmentBuilder WithDepartment(Department department)
    {
        _department = department;
        return this;
    }

    public EiamAssignmentBuilder WithChildren(IList<EiamAssignment> eiamAssignments)
    {
        _children.AddRange(eiamAssignments);
        return this;
    }

    public EiamAssignmentBuilder WithParent(EiamAssignment parentAssignment)
    {
        ArgumentNullException.ThrowIfNull(parentAssignment);

        _parent = parentAssignment;
        _parentId = parentAssignment.Id;
        return this;
    }

    public EiamAssignmentBuilder WithParentId(Guid parentAssignmentId)
    {
        _parentId = parentAssignmentId;
        return this;
    }

    public EiamAssignment Build()
    {
        return new EiamAssignment
        {
            Id = _id,
            ExternalId = _externalId,
            Role = _role,
            Committee = _committee,
            CommitteeId = _committeeId,
            Department = _department,
            Children = _children,
            DepartmentId = _departmentId,
            Parent = _parent,
            ParentId = _parentId,
        };
    }
}
