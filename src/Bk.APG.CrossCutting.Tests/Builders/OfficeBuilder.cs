using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class OfficeBuilder
{

    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private Department? _department;
    private Guid _departmentId;
    private string _uri;
    private readonly bool _isDeleted;
    private string _textDe;
    private string _textFr;
    private string _textIt;
    private readonly string _textRm;
    private string _descriptionDe;
    private string _descriptionFr;
    private string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;
    private bool _isCentralFederalAdministration;
    private bool _isGeneralSecretariat;
    private EiamAssignment? _eiamAssignment;
    private readonly Guid _eiamAssignmentId;

    public OfficeBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _uri = TestDataDefaults.NextUrl();
        _isDeleted = false;
        _textDe = TestDataDefaults.NextString();
        _textFr = TestDataDefaults.NextString();
        _textIt = TestDataDefaults.NextString();
        _textRm = TestDataDefaults.NextString();
        _descriptionDe = TestDataDefaults.NextString();
        _descriptionFr = TestDataDefaults.NextString();
        _descriptionIt = TestDataDefaults.NextString();
        _descriptionRm = TestDataDefaults.NextString();
        _sort = TestDataDefaults.NextInt();
        _oldId = TestDataDefaults.NextInt();
        _departmentId = TestDataDefaults.NextGuid();
        _department = new DepartmentBuilder().WithId(_departmentId).Build();
        _isCentralFederalAdministration = false;
        _isGeneralSecretariat = false;
        _eiamAssignment = new EiamAssignmentBuilder().Build();
        _eiamAssignmentId = TestDataDefaults.NextGuid();
    }

    public OfficeBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public OfficeBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public OfficeBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public OfficeBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public OfficeBuilder WithFrenchText(string text)
    {
        _textFr = text;
        return this;
    }

    public OfficeBuilder WithFrenchDescription(string description)
    {
        _descriptionFr = description;
        return this;
    }

    public OfficeBuilder WithItalianText(string text)
    {
        _textIt = text;
        return this;
    }

    public OfficeBuilder WithItalianDescription(string description)
    {
        _descriptionIt = description;
        return this;
    }

    public OfficeBuilder WithIsCentralFederalAdministration(bool isCentralFederalAdministration)
    {
        _isCentralFederalAdministration = isCentralFederalAdministration;
        return this;
    }

    public OfficeBuilder WithIsGeneralSecretariat(bool isGeneralSecretariat)
    {
        _isGeneralSecretariat = isGeneralSecretariat;
        return this;
    }

    public OfficeBuilder WithDepartment(Department department)
    {
        ArgumentNullException.ThrowIfNull(department);

        _department = department;
        _departmentId = department.Id;
        return this;
    }

    public OfficeBuilder WithEiamAssignment(EiamAssignment eiamAssignment)
    {
        ArgumentNullException.ThrowIfNull(eiamAssignment);

        _eiamAssignment = eiamAssignment;
        return this;
    }

    public OfficeBuilder WithDepartmentId(Guid departmentId)
    {
        _departmentId = departmentId;
        return this;
    }

    public Office Build()
    {
        return new Office
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            Department = _department,
            DepartmentId = _departmentId,
            Uri = _uri,
            IsDeleted = _isDeleted,
            TextDe = _textDe,
            TextFr = _textFr,
            TextIt = _textIt,
            TextRm = _textRm,
            DescriptionDe = _descriptionDe,
            DescriptionFr = _descriptionFr,
            DescriptionIt = _descriptionIt,
            DescriptionRm = _descriptionRm,
            Sort = _sort,
            OldId = _oldId,
            IsCentralFederalAdministration = _isCentralFederalAdministration,
            IsGeneralSecretariat = _isGeneralSecretariat,
            EiamAssignment = _eiamAssignment,
            EiamAssignmentId = _eiamAssignmentId
        };
    }
}
